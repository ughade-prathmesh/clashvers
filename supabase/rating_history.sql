-- ============================================================
-- ClashVerse Rating History Migration
-- Adds rating_history table for ELO change tracking
-- ============================================================

-- 1. Rating history table
CREATE TABLE IF NOT EXISTS public.rating_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id UUID NOT NULL REFERENCES public.matches(id) ON DELETE CASCADE,
  player_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  old_elo INTEGER NOT NULL,
  new_elo INTEGER NOT NULL,
  delta INTEGER NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Indexes for performance
CREATE INDEX IF NOT EXISTS idx_rating_history_player_created
  ON public.rating_history (player_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_rating_history_match
  ON public.rating_history (match_id);

-- 3. Store row-level history (optional - for audit)
-- Comment out if not needed
-- ALTER TABLE public.rating_history ENABLE ROW LEVEL SECURITY;
-- REVOKE ALL ON TABLE public.rating_history FROM PUBLIC, anon, authenticated;
-- GRANT SELECT, INSERT ON TABLE public.rating_history TO service_role;