-- ============================================================
-- clashvers — Consolidated Hardened Schema & RLS Migration
-- Applied to Supabase project: clashvers-prod (sjzvkgiafwpcohtzskmj)
-- Safe to run on a fresh database; idempotent for existing objects.
-- ============================================================

-- 1. Enums
DO $$ BEGIN
  CREATE TYPE public.match_status AS ENUM ('waiting', 'active', 'completed');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.match_winner AS ENUM ('player1', 'player2', 'draw');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- 2. Profiles Table (custom auth: scrypt password hash, no auth.users FK)
CREATE TABLE IF NOT EXISTS public.profiles (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username      TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  elo           INTEGER NOT NULL DEFAULT 1000 CHECK (elo >= 100),
  wins          INTEGER NOT NULL DEFAULT 0 CHECK (wins >= 0),
  losses        INTEGER NOT NULL DEFAULT 0 CHECK (losses >= 0),
  avatar_url    TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Matches Table
CREATE TABLE IF NOT EXISTS public.matches (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  status            public.match_status NOT NULL DEFAULT 'waiting',
  problem_id        TEXT NOT NULL,
  problem_title     TEXT NOT NULL,
  player1_id        UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  player2_id        UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  player1_code      TEXT,
  player2_code      TEXT,
  player1_lang      TEXT NOT NULL DEFAULT 'javascript',
  player2_lang      TEXT NOT NULL DEFAULT 'javascript',
  winner            public.match_winner,
  player1_elo_delta INTEGER NOT NULL DEFAULT 0,
  player2_elo_delta INTEGER NOT NULL DEFAULT 0,
  started_at        TIMESTAMPTZ,
  ended_at          TIMESTAMPTZ,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Community Hub Tables
CREATE TABLE IF NOT EXISTS public.nodes (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code        VARCHAR(8) NOT NULL UNIQUE,
  name        TEXT NOT NULL,
  description TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.node_memberships (
  id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  node_id   UUID NOT NULL REFERENCES public.nodes(id) ON DELETE CASCADE,
  user_id   UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role      VARCHAR(10) NOT NULL DEFAULT 'USER' CHECK (role IN ('ADMIN', 'USER')),
  joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (node_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.broadcasts (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  node_id    UUID NOT NULL REFERENCES public.nodes(id) ON DELETE CASCADE,
  author_id  UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  content    TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Indexes for query performance and FK lookups
CREATE INDEX IF NOT EXISTS idx_profiles_elo_desc
  ON public.profiles (elo DESC);

CREATE INDEX IF NOT EXISTS idx_matches_player1_status_ended
  ON public.matches (player1_id, status, ended_at DESC);

CREATE INDEX IF NOT EXISTS idx_matches_player2_status_ended
  ON public.matches (player2_id, status, ended_at DESC);

CREATE INDEX IF NOT EXISTS idx_nodes_created_desc
  ON public.nodes (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_node_memberships_user_id
  ON public.node_memberships (user_id);

CREATE INDEX IF NOT EXISTS idx_broadcasts_node_created
  ON public.broadcasts (node_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_broadcasts_author_id
  ON public.broadcasts (author_id);

-- 6. Row Level Security (Deny-all for anon/authenticated; Express backend uses service_role)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nodes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.node_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.broadcasts ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.profiles FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.matches FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.nodes FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.node_memberships FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.broadcasts FROM PUBLIC, anon, authenticated;

GRANT USAGE ON SCHEMA public TO service_role;
GRANT ALL ON TABLE public.profiles TO service_role;
GRANT ALL ON TABLE public.matches TO service_role;
GRANT ALL ON TABLE public.nodes TO service_role;
GRANT ALL ON TABLE public.node_memberships TO service_role;
GRANT ALL ON TABLE public.broadcasts TO service_role;

-- 7. Hardened ELO Update Function (SECURITY INVOKER, locked to service_role)
CREATE OR REPLACE FUNCTION public.update_elo_and_stats(
  p_winner_id UUID,
  p_loser_id  UUID,
  p_match_id  UUID,
  p_is_draw   BOOLEAN DEFAULT FALSE
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  winner_elo  INTEGER;
  loser_elo   INTEGER;
  new_w_elo   INTEGER;
  new_l_elo   INTEGER;
  expected_w  DOUBLE PRECISION;
  expected_l  DOUBLE PRECISION;
  delta_w     INTEGER;
  delta_l     INTEGER;
  actual_dw   INTEGER;
  actual_dl   INTEGER;
  k           CONSTANT INTEGER := 32;
BEGIN
  IF p_winner_id IS NULL OR p_loser_id IS NULL OR p_winner_id = p_loser_id THEN
    RAISE EXCEPTION 'winner and loser must be distinct non-null users';
  END IF;

  -- Lock both rows in deterministic order to avoid deadlocks
  PERFORM id FROM public.profiles
  WHERE id IN (p_winner_id, p_loser_id)
  ORDER BY id
  FOR UPDATE;

  SELECT elo INTO winner_elo FROM public.profiles WHERE id = p_winner_id;
  SELECT elo INTO loser_elo  FROM public.profiles WHERE id = p_loser_id;

  IF winner_elo IS NULL OR loser_elo IS NULL THEN
    RAISE EXCEPTION 'one or both player profiles not found';
  END IF;

  expected_w := 1.0 / (1.0 + power(10.0, (loser_elo - winner_elo) / 400.0));
  expected_l := 1.0 / (1.0 + power(10.0, (winner_elo - loser_elo) / 400.0));

  IF p_is_draw THEN
    delta_w := ROUND(k * (0.5 - expected_w));
    delta_l := ROUND(k * (0.5 - expected_l));
  ELSE
    delta_w := ROUND(k * (1.0 - expected_w));
    delta_l := ROUND(k * (0.0 - expected_l));
  END IF;

  new_w_elo := GREATEST(100, winner_elo + delta_w);
  new_l_elo := GREATEST(100, loser_elo + delta_l);
  actual_dw := new_w_elo - winner_elo;
  actual_dl := new_l_elo - loser_elo;

  UPDATE public.profiles SET
    elo  = new_w_elo,
    wins = CASE WHEN NOT p_is_draw THEN wins + 1 ELSE wins END
  WHERE id = p_winner_id;

  UPDATE public.profiles SET
    elo    = new_l_elo,
    losses = CASE WHEN NOT p_is_draw THEN losses + 1 ELSE losses END
  WHERE id = p_loser_id;

  UPDATE public.matches SET
    player1_elo_delta = CASE WHEN player1_id = p_winner_id THEN actual_dw ELSE actual_dl END,
    player2_elo_delta = CASE WHEN player2_id = p_winner_id THEN actual_dw ELSE actual_dl END
  WHERE id = p_match_id;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.update_elo_and_stats(UUID, UUID, UUID, BOOLEAN) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.update_elo_and_stats(UUID, UUID, UUID, BOOLEAN) TO service_role;
