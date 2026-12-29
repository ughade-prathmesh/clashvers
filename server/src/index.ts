import express, { Request, Response, NextFunction } from "express";
import { createServer } from "http";
import { Server, Socket } from "socket.io";
import { createClient } from "@supabase/supabase-js";
import cors from "cors";
import dotenv from "dotenv";
import crypto from "crypto";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import {
  hashPassword,
  verifyPassword,
  signSessionToken,
  verifySessionToken,
  extractBearerToken,
  validateUsername,
  validatePassword,
  warnIfEphemeralSecret,
} from "./auth";
import questionRoutes from "./routes/questionRoutes";
import { QUESTIONS } from "./data/questions";

dotenv.config();
warnIfEphemeralSecret();

const supabaseUrl = process.env.SUPABASE_URL?.trim() || undefined;
const supabaseServerKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY)?.trim();

const isMockMode = !supabaseUrl || supabaseUrl.includes("placeholder") || (supabaseServerKey && (supabaseServerKey.includes("placeholder") || supabaseServerKey.includes("YOUR_NEW_")));

if (isMockMode) {
  console.log("\n⚠️ [mock-mode] Running in local mock mode without a real Supabase backend.\n");
}

const mockQueryBuilder: any = {
  select: () => mockQueryBuilder,
  eq: () => mockQueryBuilder,
  or: () => mockQueryBuilder,
  order: () => mockQueryBuilder,
  limit: () => Promise.resolve({ data: [], error: null }),
  single: () => Promise.resolve({ data: null, error: null }),
  maybeSingle: () => Promise.resolve({ data: null, error: null }),
  insert: () => Promise.resolve({ data: { id: "mock-id" }, error: null }),
  update: () => Promise.resolve({ data: null, error: null }),
};

const mockSupabase = {
  from: () => mockQueryBuilder,
  rpc: () => Promise.resolve({ data: null, error: null }),
};

// Supabase client
const supabase = isMockMode ? (mockSupabase as any) : createClient(supabaseUrl as string, supabaseServerKey as string, {
  auth: { autoRefreshToken: false, persistSession: false },
});

// In-memory mock store for local testing
const mockUsers = new Map<string, { id: string; username: string; password_hash: string; elo: number; wins: number; losses: number; created_at?: string }>();

interface AuthenticatedRequest extends Request {
  auth?: { userId: string; username: string };
}

function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req.headers.authorization);
  const payload = verifySessionToken(token);
  if (!payload) {
    res.status(401).json({ error: "Authentication required. Please log in again." });
    return;
  }
  req.auth = { userId: payload.sub, username: payload.username };
  next();
}

function getOptionalAuth(req: Request): { userId: string; username: string } | null {
  const token = extractBearerToken(req.headers.authorization);
  const payload = verifySessionToken(token);
  return payload ? { userId: payload.sub, username: payload.username } : null;
}

// ── Audit logging (append-only) ───────────────────────────────────────────
async function logAction(
  action: string,
  userId: string | null,
  req: Request,
  metadata?: Record<string, unknown>
) {
  try {
    await supabase!.from("audit_logs").insert({
      user_id: userId,
      action,
      ip_address: req.headers["x-forwarded-for"] as string
        || req.socket.remoteAddress
        || undefined,
      user_agent: req.headers["user-agent"],
      metadata: metadata ?? {},
    });
  } catch (err) {
    // Never let logging block a user response
    console.error("[audit-log-error]", err);
  }
}

const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:3000")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

function isOriginAllowed(origin: string | undefined): boolean {
  if (!origin) return true; // non-browser / curl / health checks
  return allowedOrigins.includes(origin);
}

// ── Types ──────────────────────────────────────────────────────────────────

interface PlayerState {
  socketId: string;
  userId: string;
  username: string;
  elo: number;
  codeLength: number;
  code: string;
  language: string;
  lastUpdate: number;
  updateCount: number;
  windowStart: number;
  drawAttempts: number;
}

interface Room {
  roomId: string;
  matchId: string;
  creatorId: string;
  creatorElo: number;
  eloRange: number;
  eloExpandTimer?: ReturnType<typeof setInterval>;
  problem: { id: string; title: string; description: string; examples: string };
  players: Map<string, PlayerState>;
  status: "waiting" | "active" | "completed";
  createdAt: number;
  matchStarted?: number;
  matchTimer?: ReturnType<typeof setTimeout>;
  drawRequestedBy?: string | null;
  finishRequestedBy?: string | null;
}

// ── State ──────────────────────────────────────────────────────────────────

const rooms = new Map<string, Room>();
const socketToRoom = new Map<string, string>();
const socketToUser = new Map<string, string>();
const userToRoom = new Map<string, string>();

const RATE_LIMIT_MAX = 5;
const RATE_LIMIT_WINDOW = 1000;
const MATCH_DURATION = (Number(process.env.MATCH_DURATION_MINUTES) || 15) * 60 * 1000;
const ELO_START_RANGE = 200;
const ELO_EXPAND_STEP = 50;
const ELO_EXPAND_INTERVAL = 15_000; // ms
const ELO_MAX_RANGE = 600;

// ── Problems ───────────────────────────────────────────────────────────────

// PROBLEMS now sourced from questions.ts (50 questions)
const PROBLEMS = QUESTIONS.map((q) => ({
  id: q.id,
  title: q.title,
  description: q.description,
  examples: q.examples.map((e) => `Input: ${e.input}\nOutput: ${e.output}`).join("\n\n"),
}));

// ── Server ─────────────────────────────────────────────────────────────────

const app = express();

// Trust Render's proxy (forwarded headers contain real client IP)
app.set("trust proxy", 1);

// ── Helmet security headers ──
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      scriptSrc: ["'self'", "'unsafe-inline'", "https://cdnjs.cloudflare.com"],
      connectSrc: ["'self'", "https://generativelanguage.googleapis.com"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
  crossOriginEmbedderPolicy: false, // allow cross-origin images/iframe usage
  hsts: { maxAge: 31536000, includeSubDomains: true, preload: true },
  frameguard: { action: "deny" },
}));

// ── Global rate limit: 100 req/min per IP ──
const globalLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 100,
  message: { error: "Too many requests. Slow down." },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(globalLimiter);
app.use(cors({
  origin: (origin, callback) => {
    if (isOriginAllowed(origin)) callback(null, true);
    else callback(new Error(`CORS blocked for origin: ${origin}`));
  },
  credentials: true,
}));
app.use(express.json({ limit: "256kb" }));

// ── Auth rate limit: 10 req/min per IP ──
const authLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  message: { error: "Too many auth attempts. Try again later." },
  standardHeaders: true,
  legacyHeaders: false,
});

// ── Matchmaking rate limit: 30 req/min per IP ──
const matchmakingLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  message: { error: "Too many matchmaking requests. Try again later." },
  standardHeaders: true,
  legacyHeaders: false,
});

const httpServer = createServer(app);

// ── Socket rate limiting ──
const SOCKET_RATE_MAX = 20;
const SOCKET_RATE_WINDOW = 60 * 1000;
const socketRateMap = new Map<string, { count: number; windowStart: number }>();

function isSocketRateLimited(socketId: string): boolean {
  const now = Date.now();
  const entry = socketRateMap.get(socketId);
  if (!entry || now - entry.windowStart > SOCKET_RATE_WINDOW) {
    socketRateMap.set(socketId, { count: 1, windowStart: now });
    return false;
  }
  entry.count++;
  if (entry.count > SOCKET_RATE_MAX) return true;
  return false;
}

// Clean up old socket rate entries periodically
setInterval(() => {
  const now = Date.now();
  for (const [id, entry] of socketRateMap) {
    if (now - entry.windowStart > SOCKET_RATE_WINDOW * 2) socketRateMap.delete(id);
  }
}, SOCKET_RATE_WINDOW * 2);

// ── Socket connection limits ──
const MAX_CONNECTIONS_PER_IP = 10;
const ipConnectionMap = new Map<string, number>();

function trackConnection(ip: string, increment: boolean): number {
  const count = (ipConnectionMap.get(ip) || 0) + (increment ? 1 : -1);
  if (count <= 0) { ipConnectionMap.delete(ip); return 0; }
  ipConnectionMap.set(ip, count);
  return count;
}

const io = new Server(httpServer, {
  cors: {
    origin: (origin, callback) => {
      if (isOriginAllowed(origin)) callback(null, true);
      else callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    methods: ["GET", "POST"],
    credentials: true,
  },
});

// Helper to get real client IP from Socket.IO handshake (behind proxy)
function getSocketIp(socket: Socket): string {
  const forwarded = socket.handshake.headers['x-forwarded-for'];
  if (typeof forwarded === 'string') {
    return forwarded.split(',')[0].trim();
  }
  return socket.handshake.address;
}

// Authenticate every Socket.IO connection via signed session token
io.use((socket, next) => {
  // Connection limit per IP - use helper to get real client IP
  const ip = getSocketIp(socket);
  const count = trackConnection(ip, true);
  if (count > MAX_CONNECTIONS_PER_IP) {
    trackConnection(ip, false);
    return next(new Error("TOO_MANY_CONNECTIONS"));
  }

  const token = typeof socket.handshake.auth?.token === "string"
    ? socket.handshake.auth.token
    : undefined;
  const payload = verifySessionToken(token);
  if (!payload) {
    trackConnection(ip, false);
    return next(new Error("UNAUTHORIZED"));
  }
  socket.data.userId = payload.sub;
  socket.data.username = payload.username;
  return next();
});

// ── Helpers ────────────────────────────────────────────────────────────────

function getRoomBySocket(socketId: string): Room | null {
  const roomId = socketToRoom.get(socketId);
  return roomId ? (rooms.get(roomId) ?? null) : null;
}

function isRateLimited(player: PlayerState): boolean {
  const now = Date.now();
  if (now - player.windowStart > RATE_LIMIT_WINDOW) { player.windowStart = now; player.updateCount = 0; }
  player.updateCount++;
  return player.updateCount > RATE_LIMIT_MAX;
}

function cleanupRoom(roomId: string) {
  const room = rooms.get(roomId);
  if (!room) return;
  if (room.matchTimer) clearTimeout(room.matchTimer);
  if (room.eloExpandTimer) clearInterval(room.eloExpandTimer);
  for (const [, player] of room.players) {
    socketToRoom.delete(player.socketId);
    socketToUser.delete(player.socketId);
    userToRoom.delete(player.userId);
  }
  rooms.delete(roomId);
  console.log(`[cleanup] Room ${roomId} destroyed.`);
}

function getRandomProblem() {
  return PROBLEMS[Math.floor(Math.random() * PROBLEMS.length)];
}

/** Fetch player ELO from Supabase profiles. Uses service_role key context for RLS bypass. */
async function fetchPlayerElo(userId: string): Promise<number> {
  try {
    if (isMockMode) {
      const user = mockUsers.get(userId);
      return user?.elo ?? 1000;
    }
    // Use the service-role-key supabase client (bypasses RLS) — the server process
    // initializes supabase with the service key if available, otherwise falls back.
    const { data, error } = await supabase!.from("profiles").select("elo").eq("id", userId).single();
    if (error || !data) return 1000;
    return (data as any).elo ?? 1000;
  } catch (err) {
    console.error("[fetch-elo-error]", err);
    return 1000;
  }
}

/**
 * Call the Supabase update_elo_and_stats RPC and return the ELO deltas.
 * Also logs to rating_history table.
 * For draws, p_winner_id / p_loser_id are still required by the function —
 * we pass p1 as "winner" and p2 as "loser" and set p_is_draw = true.
 */
async function callEloUpdate(
  matchId: string,
  winnerId: string,
  loserId: string,
  isDraw: boolean
): Promise<{ winnerDelta: number; loserDelta: number }> {
  try {
    if (isMockMode) {
      if (isDraw) return { winnerDelta: 0, loserDelta: 0 };
      const winner = mockUsers.get(winnerId);
      const loser = mockUsers.get(loserId);
      if (winner) { winner.elo += 20; winner.wins += 1; }
      if (loser) { loser.elo = Math.max(0, loser.elo - 20); loser.losses += 1; }
      return { winnerDelta: 20, loserDelta: -20 };
    }

    // Fetch player ELOs BEFORE updating (they're needed for delta calculation)
    const { data: p1Before } = await supabase.from("profiles").select("elo").eq("id", winnerId).single();
    const { data: p2Before } = await supabase.from("profiles").select("elo").eq("id", loserId).single();
    const oldWinnerElo = (p1Before as any)?.elo ?? 1000;
    const oldLoserElo = (p2Before as any)?.elo ?? 1000;

    console.log(`[callEloUpdate] calling RPC with matchId=${matchId} winnerId=${winnerId} loserId=${loserId} isDraw=${isDraw}`);
    const { error } = await supabase.rpc("update_elo_and_stats", {
      p_winner_id: winnerId,
      p_loser_id: loserId,
      p_match_id: matchId,
      p_is_draw: isDraw,
    });
    if (error) {
      console.error("[elo-rpc-error]", error.message, error.details, error.hint);
      return { winnerDelta: 0, loserDelta: 0 };
    }

    // Fetch updated ELOs after RPC
    const { data: p1After, error: e1 } = await supabase.from("profiles").select("elo").eq("id", winnerId).single();
    const { data: p2After, error: e2 } = await supabase.from("profiles").select("elo").eq("id", loserId).single();

    const newWinnerElo = (p1After as any)?.elo ?? oldWinnerElo;
    const newLoserElo = (p2After as any)?.elo ?? oldLoserElo;

    // Store rating history
    const deltaW = newWinnerElo - oldWinnerElo;
    const deltaL = newLoserElo - oldLoserElo;

    await supabase.from("rating_history").insert([
      { match_id: matchId, player_id: winnerId, old_elo: oldWinnerElo, new_elo: newWinnerElo, delta: deltaW },
      { match_id: matchId, player_id: loserId, old_elo: oldLoserElo, new_elo: newLoserElo, delta: deltaL },
    ]);

    console.log("[callEloUpdate] ✓ ELO updated, deltas:", { winnerDelta: deltaW, loserDelta: deltaL });
    return { winnerDelta: deltaW, loserDelta: deltaL };
  } catch (err) {
    console.error("[elo-update-error]", err);
    return { winnerDelta: 0, loserDelta: 0 };
  }
}

/** Heuristic code scorer — higher = more complete solution */
function scoreCode(code: string): number {
  const lines = code.split("\n").filter((l) => {
    const t = l.trim();
    return t.length > 3 && !t.startsWith("//") && !t.startsWith("#") && t !== "{" && t !== "}" && t !== "};" && t !== "pass";
  });
  const patterns = (code.match(/\b(for|while|if|else|return|map|filter|reduce|forEach|indexOf|includes|sort|slice|splice|push|parseInt|Object\.|Math\.)\b/g) || []).length;
  return lines.length * 2 + patterns * 3;
}

async function callGeminiEvaluation(problem: string, p1Code: string, p2Code: string) {
  try {
    const prompt = `You are an expert technical interviewer evaluating two candidates.
The problem is:
${problem}

Candidate 1 Code (player1):
\`\`\`
${p1Code}
\`\`\`

Candidate 2 Code (player2):
\`\`\`
${p2Code}
\`\`\`

Evaluate both candidates based on Correctness, Time/Space Complexity, and Line-by-Line Code Cleanliness.
Explain everything in VERY SIMPLE, beginner-friendly terms. Avoid overly complex jargon and explain any concept (like Big-O) using easy analogies if needed.
Decide who wins. Return ONLY parseable JSON matching exactly this schema, without markdown wrappers:
{
  "winner": "player1" | "player2" | "draw",
  "overall_verdict": "Short 1-2 sentence summary in simple terms of why the winner was chosen.",
  "p1_evaluation": {
    "feedback": "Simple, beginner-friendly review of their logic and time complexity.",
    "improvements": "Easy-to-understand advice or optimizations on where they could improve."
  },
  "p2_evaluation": {
    "feedback": "Simple, beginner-friendly review of their logic and time complexity.",
    "improvements": "Easy-to-understand advice or optimizations on where they could improve."
  }
}`;

    const geminiModel = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${geminiModel}:generateContent?key=${encodeURIComponent(process.env.GEMINI_API_KEY!)}`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: "application/json" } })
    });
    const data = await res.json();
    
    if (!(data as any).candidates || (data as any).candidates.length === 0) {
      console.error("[gemini-data-error] No candidates returned from Gemini API. Raw Data:", JSON.stringify(data));
      throw new Error("No candidates returned");
    }

    let text = (data as any).candidates[0].content.parts[0].text;
    
    // Fallback: strip markdown json wrappers if present
    if (text.startsWith("```json")) {
      text = text.replace(/^```json\n?/, "").replace(/\n?```$/,"").trim();
    }
    
    return JSON.parse(text);
  } catch (err) {
    console.error("[gemini-error]", err);
    return { winner: "draw", overall_verdict: "AI Evaluation failed. Defaulting to draw.", p1_evaluation: null, p2_evaluation: null };
  }
}

async function evaluateAndReveal(room: Room, forcedWinner?: "player1" | "player2" | "draw") {
  if (room.status === "completed") return;

  // Idempotency: check if match is already completed in the database
  if (!isMockMode) {
    try {
      const { data: existingMatch } = await supabase!
        .from("matches")
        .select("status, winner")
        .eq("id", room.matchId)
        .single();
      if (existingMatch && existingMatch.status === "completed") {
        room.status = "completed";
        if (room.matchTimer) { clearTimeout(room.matchTimer); room.matchTimer = undefined; }
        if (room.eloExpandTimer) { clearInterval(room.eloExpandTimer); room.eloExpandTimer = undefined; }
        return;
      }
    } catch (err) {
      console.error("[idempotency-check-error]", err);
    }
  }

  room.status = "completed";
  if (room.matchTimer) { clearTimeout(room.matchTimer); room.matchTimer = undefined; }
  if (room.eloExpandTimer) { clearInterval(room.eloExpandTimer); room.eloExpandTimer = undefined; }

  const players = Array.from(room.players.values());
  if (players.length < 2) return;
  const [p1, p2] = players;

  // Tell clients AI is thinking
  io.to(room.roomId).emit("ai_evaluating");
  await new Promise((res) => setTimeout(res, 2500));

  let winner: "player1" | "player2" | "draw" = "draw"; // Default, will be overwritten
  let explanation = "";
  let evaluations = {};
  let eloDeltas: Record<string, number> = {};
  let isNotEvaluated = false;

  if (forcedWinner) {
    winner = forcedWinner;
    explanation = "Match ended early via mutual agreement or connection forfeit.";
  } else {
    let aiResult: any;
    let attempts = 0;
    const maxAttempts = 2; // Initial attempt + 1 retry
    const timeoutMs = 30000;

    while (attempts < maxAttempts) {
      attempts++;
      try {
        console.log(`[ai-judge] Attempt ${attempts}/${maxAttempts} for room ${room.roomId}`);
        aiResult = await Promise.race([
          callGeminiEvaluation(room.problem.description, p1.code, p2.code),
          new Promise((_, reject) => setTimeout(() => reject(new Error("Gemini evaluation timeout")), timeoutMs)),
        ]);
        winner = aiResult.winner;
        explanation = aiResult.overall_verdict;
        if (aiResult.p1_evaluation && aiResult.p2_evaluation) {
          evaluations = { [p1.userId]: aiResult.p1_evaluation, [p2.userId]: aiResult.p2_evaluation };
        }
        console.log(`[ai-judge] Gemini judged after ${attempts} attempt(s): ${winner}`);
        break; // Success, exit retry loop
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Gemini error';
        console.error(`[ai-judge] Attempt ${attempts} failed: ${errorMsg}`);
        if (attempts >= maxAttempts) {
          console.error(`[ai-judge] All ${maxAttempts} attempts failed - marking as not evaluated`);
          winner = "draw"; // Use draw to indicate unevaluated (0 ELO change)
          explanation = "Match result not evaluated — AI timeout or error after multiple attempts.";
          isNotEvaluated = true;
        }
      }
    }
  }

  console.log(`[evaluate] matchId=${room.matchId} winner=${winner}`);
  console.log(`[evaluate] p1=${p1.username}(${p1.userId}) p2=${p2.username}(${p2.userId})`);

  try {
    const { error: matchUpdateError } = await supabase.from("matches").update({ status: "completed", player1_code: p1.code, player2_code: p2.code, player1_lang: p1.language, player2_lang: p2.language, winner, ended_at: new Date().toISOString() }).eq("id", room.matchId);
    if (matchUpdateError) console.error("[match-update-error]", matchUpdateError.message);
    else console.log("[match-update] ✓ match marked completed");
  } catch (err) {
    console.error("[match-update-exception]", err);
  }

  // ── ELO Update ─────────────────────────────────────────────────────────
  // Skip ELO update if match was not evaluated (isNotEvaluated means winner is "draw" with 0 deltas)
  if (!isNotEvaluated) {
    try {
      const isDraw = winner === "draw";
      const winnerId = isDraw ? p1.userId : (winner === "player1" ? p1.userId : p2.userId);
      const loserId  = isDraw ? p2.userId : (winner === "player1" ? p2.userId : p1.userId);
      console.log(`[elo] calling RPC: matchId=${room.matchId} winnerId=${winnerId} loserId=${loserId} isDraw=${isDraw}`);

      const { winnerDelta, loserDelta } = await callEloUpdate(room.matchId, winnerId, loserId, isDraw);
      eloDeltas[winnerId] = winnerDelta;
      eloDeltas[loserId]  = loserDelta;
      console.log(`[elo] result → ${p1.username}: ${eloDeltas[p1.userId] >= 0 ? "+" : ""}${eloDeltas[p1.userId]}  |  ${p2.username}: ${eloDeltas[p2.userId] >= 0 ? "+" : ""}${eloDeltas[p2.userId]}`);

      if (winnerDelta === 0 && loserDelta === 0 && !isDraw) {
        console.error("[elo] ⚠ BOTH DELTAS ARE ZERO for a non-draw — RPC likely failed silently!");
      }
    } catch (err) {
      console.error("[elo-update-error]", err);
    }
  } else {
    console.log(`[elo] skipped - match not evaluated for room ${room.roomId}`);
  }

  // Audit log match completion
  await logAction(
    "match_completed",
    p1.userId,
    { headers: {} } as Request,
    {
      matchId: room.matchId,
      winner,
      explanation,
      player1_id: p1.userId,
      player1_username: p1.username,
      player2_id: p2.userId,
      player2_username: p2.username,
      eloDeltas,
      problemId: room.problem.id,
      isDraw: winner === "draw",
      isNotEvaluated,
    }
  );

  console.log(`[evaluate] players in room ${room.roomId}:`, Array.from(room.players.keys()));

  // Fetch updated ELOs for live broadcast
  let p1Elo = p1.elo, p2Elo = p2.elo;
  if (!isMockMode) {
    try {
      const { data: up1 } = await supabase.from("profiles").select("elo").eq("id", p1.userId).single();
      const { data: up2 } = await supabase.from("profiles").select("elo").eq("id", p2.userId).single();
      p1Elo = (up1 as any)?.elo ?? p1Elo;
      p2Elo = (up2 as any)?.elo ?? p2Elo;
    } catch {}
  }

  io.to(room.roomId).emit("reveal", {
    winner,
    explanation,
    evaluations,
    eloDeltas,
    players: [
      { userId: p1.userId, username: p1.username, code: p1.code, language: p1.language, elo: p1Elo },
      { userId: p2.userId, username: p2.username, code: p2.code, language: p2.language, elo: p2Elo },
    ],
  });

  // Broadcast live leaderboard update to all connected clients
  if (!isMockMode) {
    try {
      const { data: leaderboard } = await supabase
        .from("profiles")
        .select("id, username, elo, wins, losses, avatar_url")
        .order("elo", { ascending: false })
        .limit(50);
      io.emit("leaderboard_updated", { players: leaderboard ?? [] });
    } catch (err) {
      console.error("[leaderboard-broadcast-error]", err);
    }
  } else {
    // Mock mode: generate from mockUsers
    const mockLB = Array.from(mockUsers.values()).map(u => ({
      id: u.id, username: u.username, elo: u.elo, wins: u.wins, losses: u.losses, avatar_url: null
    })).sort((a, b) => b.elo - a.elo);
    io.emit("leaderboard_updated", { players: mockLB });
  }

  // Clean up user-to-room mappings after match completes
  for (const userId of [p1.userId, p2.userId]) {
    userToRoom.delete(userId);
  }

  setTimeout(() => cleanupRoom(room.roomId), 30_000);
}

// ── REST ───────────────────────────────────────────────────────────────────

app.get("/health", (_, res) => res.json({ status: "ok", rooms: rooms.size }));
app.get("/problems", (_, res) => res.json(PROBLEMS));

// ── Question API ──────────────────────────────────────────────────────────────
app.use("/api/questions", questionRoutes);

/** Leaderboard — top 50 players by ELO */
app.get("/leaderboard", async (_, res) => {
  try {
    if (isMockMode) {
      const list = Array.from(mockUsers.values())
        .map(u => ({ id: u.id, username: u.username, elo: u.elo, wins: u.wins, losses: u.losses, created_at: u.created_at }))
        .sort((a, b) => b.elo - a.elo || b.wins - a.wins || new Date(a.created_at ?? 0).getTime() - new Date(b.created_at ?? 0).getTime())
        .slice(0, 50);
      res.json(list);
      return;
    }
    // Sort and limit in the database: ELO desc, wins desc, created_at asc (oldest first for ties)
    const { data, error } = await supabase!
      .from("profiles")
      .select("id, username, elo, wins, losses, avatar_url, created_at")
      .order("elo", { ascending: false })
      .order("wins", { ascending: false })
      .order("created_at", { ascending: true })
      .limit(50);
    if (error) { res.status(500).json({ error: error.message }); return; }
    res.json(data ?? []);
  } catch {
    res.status(500).json({ error: "Leaderboard unavailable" });
  }
});

/** Single player rank position (for users outside top 50) */
app.get("/rank/:userId", async (req, res) => {
  try {
    if (isMockMode) {
      const users = Array.from(mockUsers.values())
        .sort((a, b) => b.elo - a.elo || b.wins - a.wins || new Date(a.created_at ?? 0).getTime() - new Date(b.created_at ?? 0).getTime());
      const idx = users.findIndex(u => u.id === req.params.userId);
      if (idx === -1) { res.json({ rank: null, elo: null }); return; }
      res.json({ rank: idx + 1, elo: users[idx].elo, username: users[idx].username });
      return;
    }
    const { data, error } = await supabase!
      .rpc('player_rank', { p_user_id: req.params.userId });
    if (error || !data) {
      // Fallback: compute rank from profiles if RPC doesn't exist
      const { data: all } = await supabase!
        .from("profiles")
        .select("id, username, elo, wins, losses, created_at")
        .order("elo", { ascending: false })
        .order("wins", { ascending: false })
        .order("created_at", { ascending: true });
      if (error || !all) { res.json({ rank: null, elo: null }); return; }
      const idx = (all as any[]).findIndex(u => u.id === req.params.userId);
      res.json({ rank: idx === -1 ? null : idx + 1, elo: idx === -1 ? null : (all as any[])[idx].elo });
      return;
    }
    res.json(data);
  } catch {
    res.json({ rank: null, elo: null });
  }
});

/** Single player profile */
app.get("/profile/:userId", async (req, res) => {
  try {
    if (isMockMode) {
      const user = mockUsers.get(req.params.userId);
      if (!user) { res.json({ elo: null, wins: null, losses: null }); return; }
      res.json({ id: user.id, username: user.username, elo: user.elo, wins: user.wins, losses: user.losses });
      return;
    }
    const { data, error } = await supabase!
      .from("profiles")
      .select("id, username, elo, wins, losses")
      .eq("id", req.params.userId)
      .single();
    if (error || !data) { res.json({ elo: null, wins: null, losses: null }); return; }
    res.json(data);
  } catch {
    res.json({ elo: null, wins: null, losses: null });
  }
});

/** Match history for a player — last 20 completed matches (authenticated owner only) */
app.get("/matches/:userId", requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const userId = req.params.userId;
    if (userId !== req.auth!.userId) {
      res.status(403).json({ error: "Cannot access another player's match history" });
      return;
    }
    if (isMockMode) {
      res.json([]);
      return;
    }
    const { data, error } = await supabase!
      .from("matches")
      .select("id, status, problem_title, winner, player1_id, player2_id, player1_elo_delta, player2_elo_delta, ended_at, created_at")
      .or(`player1_id.eq.${userId},player2_id.eq.${userId}`)
      .eq("status", "completed")
      .order("ended_at", { ascending: false })
      .limit(20);
    if (error) { res.status(500).json({ error: error.message }); return; }

    // Resolve usernames for display
    const playerIds = new Set<string>();
    for (const m of data ?? []) {
      if (m.player1_id) playerIds.add(m.player1_id);
      if (m.player2_id) playerIds.add(m.player2_id);
    }
    const usernameMap: Record<string, string> = {};
    if (playerIds.size > 0 && !isMockMode) {
      const { data: profiles } = await supabase!
        .from("profiles")
        .select("id, username")
        .in("id", Array.from(playerIds));
      for (const p of profiles ?? []) usernameMap[(p as any).id] = (p as any).username;
    }

    const enriched = (data ?? []).map((m: any) => ({
      ...m,
      player1_username: usernameMap[m.player1_id] ?? "Unknown",
      player2_username: m.player2_id ? (usernameMap[m.player2_id] ?? "Unknown") : null,
    }));

    res.json(enriched);
  } catch {
    res.status(500).json({ error: "Match history unavailable" });
  }
});

// ── HUB (Nodes) ────────────────────────────────────────────────────────────

/** Get all active nodes (Directory) */
app.get("/api/nodes", async (req, res) => {
  const auth = getOptionalAuth(req);
  try {
    const { data: nodes, error } = await supabase.from("nodes").select("id, name, created_at, code").order("created_at", { ascending: false });
    if (error) { res.status(500).json({ error: error.message }); return; }

    let memberships: { node_id: string }[] = [];
    if (auth?.userId) {
      const { data: mems } = await supabase.from("node_memberships").select("node_id").eq("user_id", auth.userId);
      memberships = (mems as { node_id: string }[]) || [];
    }
    const memSet = new Set(memberships.map((m) => m.node_id));

    const enriched = (nodes ?? []).map((n: any) => ({
      id: n.id,
      name: n.name,
      created_at: n.created_at,
      isMember: memSet.has(n.id),
      code: memSet.has(n.id) ? n.code : undefined
    }));

    res.json(enriched);
  } catch {
    res.status(500).json({ error: "Failed to fetch Nodes" });
  }
});

/** Create a new Node */
app.post("/api/nodes/create", requireAuth, async (req: AuthenticatedRequest, res) => {
  const userId = req.auth!.userId;
  const { code, name } = req.body;
  if (typeof code !== "string" || typeof name !== "string" || !code.trim() || !name.trim()) {
    res.status(400).json({ error: "Valid code and name required" });
    return;
  }
  const codeUpper = code.trim().toUpperCase();
  const cleanName = name.trim().slice(0, 40);
  if (!/^[A-Z0-9]{6,8}$/.test(codeUpper)) {
    res.status(400).json({ error: "Code must be 6 to 8 alphanumeric characters" });
    return;
  }
  try {
    const { data: newNode, error: createError } = await supabase.from("nodes")
      .insert({ code: codeUpper, name: cleanName, description: "Encrypted Local Network" })
      .select().single();
    if (createError || !newNode) { res.status(500).json({ error: "Failed to initialize Node. Integrity error." }); return; }
    
    const { error: memError } = await supabase
      .from("node_memberships")
      .insert({ node_id: newNode.id, user_id: userId, role: "ADMIN" });
    if (memError) {
      res.status(500).json({ error: "Node created, but failed to assign admin role." });
      return;
    }
    res.json({ node: newNode, role: "ADMIN" });
  } catch {
    res.status(500).json({ error: "Internal Server Error" });
  }
});

/** Join an existing Node via Credential */
app.post("/api/nodes/join", requireAuth, async (req: AuthenticatedRequest, res) => {
  const userId = req.auth!.userId;
  const { code } = req.body;
  if (typeof code !== "string" || !code.trim()) {
    res.status(400).json({ error: "Credential code required" });
    return;
  }

  try {
    const codeUpper = code.trim().toUpperCase();
    const { data: node } = await supabase.from("nodes").select("*").eq("code", codeUpper).maybeSingle();
    
    if (!node) {
      res.status(404).json({ error: "Invalid Credential Code" });
      return;
    }

    // Check membership
    const { data: membership } = await supabase.from("node_memberships")
      .select("role").eq("node_id", node.id).eq("user_id", userId).maybeSingle();

    let role = "USER";
    if (!membership) {
      const { error: memErr } = await supabase.from("node_memberships")
        .insert({ node_id: node.id, user_id: userId, role });
      if (memErr) { res.status(500).json({ error: "Failed to join Node" }); return; }
    } else {
      role = membership.role;
    }

    res.json({ node, role });
  } catch (err) {
    console.error("[node-join-error]", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

/** Get Node Data (Members & Broadcasts) — requires active membership */
app.get("/api/nodes/:code", requireAuth, async (req: AuthenticatedRequest, res) => {
  const userId = req.auth!.userId;
  try {
    const codeUpper = req.params.code.toUpperCase();
    const { data: node, error: nErr } = await supabase.from("nodes").select("*").eq("code", codeUpper).single();
    if (nErr || !node) { res.status(404).json({ error: "Node offline" }); return; }

    const { data: myMembership } = await supabase.from("node_memberships")
      .select("role").eq("node_id", node.id).eq("user_id", userId).maybeSingle();
    if (!myMembership) {
      res.status(403).json({ error: "Membership required to access this node" });
      return;
    }

    const { data: membersRows } = await supabase.from("node_memberships")
      .select("user_id, role, profiles!inner(username, elo)")
      .eq("node_id", node.id);

    const members = (membersRows ?? []).map((m: any) => ({
      userId: m.user_id,
      role: m.role,
      username: m.profiles?.username || "Unknown Unit",
      elo: m.profiles?.elo || 1000
    }));

    const { data: broadcastRows } = await supabase.from("broadcasts")
      .select("id, content, created_at, profiles!inner(username)")
      .eq("node_id", node.id)
      .order("created_at", { ascending: false });

    const broadcasts = (broadcastRows ?? []).map((b: any) => ({
      id: b.id,
      content: b.content,
      createdAt: b.created_at,
      author: b.profiles?.username || "SYSADMIN"
    }));

    res.json({ node, members, broadcasts });
  } catch (err) {
    console.error("[node-fetch-error]", err);
    res.status(500).json({ error: "Failed to fetch Node data" });
  }
});

/** Publish Broadcast (Admin Only) */
app.post("/api/nodes/:code/broadcast", requireAuth, async (req: AuthenticatedRequest, res) => {
  const userId = req.auth!.userId;
  const { content } = req.body;
  if (typeof content !== "string" || !content.trim()) {
    res.status(400).json({ error: "Broadcast content required" });
    return;
  }
  const cleanContent = content.trim().slice(0, 1000);

  try {
    const codeUpper = req.params.code.toUpperCase();
    const { data: node } = await supabase.from("nodes").select("id").eq("code", codeUpper).single();
    if (!node) { res.status(404).json({ error: "Node offline" }); return; }

    const { data: membership } = await supabase.from("node_memberships")
      .select("role").eq("node_id", node.id).eq("user_id", userId).single();
    
    if (!membership || membership.role !== "ADMIN") {
      res.status(403).json({ error: "Clearance Level Insufficient" }); return;
    }

    const { data: broadcast, error: bErr } = await supabase.from("broadcasts")
      .insert({ node_id: node.id, author_id: userId, content: cleanContent })
      .select("id, content, created_at, profiles!inner(username)").single();

    if (bErr) { res.status(500).json({ error: "Failed to broadcast" }); return; }
    res.json({ success: true, broadcast });
  } catch (err) {
    console.error("[broadcast-error]", err);
    res.status(500).json({ error: "Failed to broadcast" });
  }
});

app.post("/auth/register", authLimiter, async (req, res) => {
  const uCheck = validateUsername(req.body?.username);
  if (!uCheck.ok) { res.status(400).json({ error: uCheck.error }); return; }
  const pCheck = validatePassword(req.body?.password, uCheck.value);
  if (!pCheck.ok) { res.status(400).json({ error: pCheck.error }); return; }

  const username = uCheck.value;
  const password = pCheck.value;

  try {
    const userId = crypto.randomUUID();
    const passwordHash = hashPassword(password);

    if (isMockMode) {
      // Check existing mock users
      for (const [, u] of mockUsers) {
        if (u.username.toLowerCase() === username.toLowerCase()) {
          res.status(409).json({ error: "Username already taken" });
          return;
        }
      }
      mockUsers.set(userId, { id: userId, username, password_hash: passwordHash, elo: 1000, wins: 0, losses: 0 });
      await logAction("register", userId, req as Request, { username });
      const token = signSessionToken(userId, username);
      res.status(201).json({ token, userId, username, elo: 1000 });
      return;
    }

    // Check if username already exists
    const { data: existing } = await supabase!.from("profiles").select("id").eq("username", username).maybeSingle();
    if (existing) { res.status(400).json({ error: "Registration failed. Try again." }); return; }

    const { error } = await supabase.from("profiles").insert({
      id: userId,
      username,
      password_hash: passwordHash,
      elo: 1000,
      wins: 0,
      losses: 0
    });

    if (error) {
      if ((error as any).code === "23505") {
        res.status(400).json({ error: "Registration failed. Try again." });
        return;
      }
      throw error;
    }
    const token = signSessionToken(userId, username);
    res.status(201).json({ token, userId, username, elo: 1000 });
  } catch (err) {
    console.error("[register-error]", err);
    res.status(500).json({ error: "Failed to create account" });
  }
});

app.post("/auth/login", authLimiter, async (req, res) => {
  const username = typeof req.body?.username === "string" ? req.body.username.trim() : "";
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  if (!username || !password) {
    res.status(400).json({ error: "Username and Password required" });
    return;
  }

  try {
    if (isMockMode) {
      let foundUser: any = null;
      for (const [, u] of mockUsers) {
        if (u.username.toLowerCase() === username.toLowerCase()) {
          foundUser = u;
          break;
        }
      }
      if (!foundUser || !verifyPassword(password, foundUser.password_hash)) {
        await logAction("login_failed", null, req as Request, { username });
        res.status(401).json({ error: "Incorrect username or password" });
        return;
      }
      await logAction("login_success", foundUser.id, req as Request, { username });
      const token = signSessionToken(foundUser.id, foundUser.username);
      res.json({ token, userId: foundUser.id, username: foundUser.username, elo: foundUser.elo });
      return;
    }

    const { data, error } = await supabase!
      .from("profiles")
      .select("id, username, password_hash, elo")
      .eq("username", username)
      .single();

    if (error || !data) {
      await logAction("login_failed", null, req as Request, { username });
      res.status(401).json({ error: "Incorrect username or password" });
      return;
    }

    const user = data as { id: string; username: string; password_hash: string; elo: number };
    if (!verifyPassword(password, user.password_hash)) {
      await logAction("login_failed", null, req as Request, { username });
      res.status(401).json({ error: "Incorrect username or password" });
      return;
    }

    await logAction("login_success", user.id, req as Request, { username });
    const token = signSessionToken(user.id, user.username);
    res.json({ token, userId: user.id, username: user.username, elo: user.elo });
  } catch (err) {
    console.error("[login-error]", err);
    res.status(500).json({ error: "Login failed" });
  }
});

/** Cancel/leave a waiting room (called when user cancels matchmaking or navigates away) */
app.post("/room/leave", matchmakingLimiter, requireAuth, async (req: AuthenticatedRequest, res) => {
  const userId = req.auth!.userId;

  const roomId = userToRoom.get(userId);
  if (!roomId) {
    res.json({ success: true, message: "No active room found" });
    return;
  }

  const room = rooms.get(roomId);
  if (!room || room.status !== "waiting") {
    res.json({ success: true, message: "Room already active or completed" });
    return;
  }

  // Clean up mappings
  socketToRoom.forEach((sid, sidKey) => {
    if (socketToUser.get(sidKey) === userId) {
      socketToRoom.delete(sidKey);
      socketToUser.delete(sidKey);
    }
  });
  userToRoom.delete(userId);

  // Cancel the match record in database if pending
  if (!isMockMode) {
    try {
      await supabase.from("matches").update({ status: "cancelled" }).eq("id", roomId);
    } catch (err) {
      console.error("[room-leave-db-error]", err);
    }
  }

  rooms.delete(roomId);
  console.log(`[matchmaking] ${req.auth!.username} cancelled room ${roomId}`);

  res.json({ success: true, message: "Left matchmaking queue" });
});

app.post("/room/create", matchmakingLimiter, requireAuth, async (req: AuthenticatedRequest, res) => {
  const { userId, username } = req.auth!;

  // Per-user: only one active match per user
  if (userToRoom.has(userId)) {
    const existingRoomId = userToRoom.get(userId)!;
    const existingRoom = rooms.get(existingRoomId);
    if (existingRoom && existingRoom.status !== "completed") {
      res.status(409).json({ error: "You already have an active match", roomId: existingRoomId });
      return;
    }
    // Clean up stale mapping
    userToRoom.delete(userId);
  }

  // Fetch this player's ELO for matchmaking
  const playerElo = await fetchPlayerElo(userId);
  console.log(`[matchmaking] ${username} ELO=${playerElo} searching for room…`);

  // Find ANY waiting room (not ELO-based, first-come-first-served)
  for (const [, room] of rooms) {
    if (
      room.status === "waiting" &&
      room.creatorId !== userId &&
      room.players.size < 2
    ) {
      // Per-user: don't let user join two matches (only skip if creator has a DIFFERENT active match)
      if (userToRoom.has(room.creatorId) && userToRoom.get(room.creatorId) !== room.roomId) {
        continue;
      }
      console.log(`[matchmaking] ${username} joined room created by ${room.creatorId}`);
      res.json({ roomId: room.roomId, joined: true, playerElo });
      return;
    }
  }

  // No compatible room found — create a new one
  const problem = getRandomProblem();
  let matchId: string = crypto.randomUUID(); // Valid UUID fallback
  try {
    const { data: match, error } = await supabase.from("matches").insert({ player1_id: userId, problem_id: problem.id, problem_title: problem.title, status: "waiting" }).select().single();
    if (error) {
      console.error("[Match Insert Error]:", error);
    } else if (match) {
      matchId = (match as any).id as string;
    }
  } catch (err) {
    console.error("[Match Insert Exception]:", err);
  }

  const newRoom: Room = {
    roomId: matchId,
    matchId,
    creatorId: userId,
    creatorElo: playerElo,
    eloRange: ELO_START_RANGE,
    problem,
    players: new Map(),
    status: "waiting",
    createdAt: Date.now(),
    drawRequestedBy: null,
    finishRequestedBy: null,
  };

  rooms.set(matchId, newRoom);
  userToRoom.set(userId, matchId);
  console.log(`[matchmaking] ${username} created room ${matchId}`);
  res.json({ roomId: matchId, joined: false, playerElo });
});

// ── Sockets ────────────────────────────────────────────────────────────────

io.on("connection", (socket: Socket) => {
  console.log(`[connect] ${socket.id}`);

  // JOIN ROOM (identity verified from Socket.IO handshake JWT)
  socket.on("join_room", async ({ roomId, language = "python" }: { roomId: string; language?: string }) => {
    if (isSocketRateLimited(socket.id)) { socket.emit("error_msg", { message: "Rate limited. Slow down." }); return; }
    const userId = socket.data.userId as string;
    const username = socket.data.username as string;
    const room = rooms.get(roomId);
    if (!room) { socket.emit("error_msg", { message: "Room not found" }); return; }
    if (room.players.size >= 2 && !room.players.has(userId)) { socket.emit("error_msg", { message: "Room is full" }); return; }
    if (room.status === "completed") { socket.emit("error_msg", { message: "Match already over" }); return; }

    if (room.players.has(userId)) {
      const old = room.players.get(userId)!;
      socketToRoom.delete(old.socketId);
      socketToUser.delete(old.socketId);
    }

    const playerElo = await fetchPlayerElo(userId);
    const playerState: PlayerState = { socketId: socket.id, userId, username, elo: playerElo, codeLength: 0, code: "", language, lastUpdate: 0, updateCount: 0, windowStart: Date.now(), drawAttempts: 0 };
    room.players.set(userId, playerState);
    socketToRoom.set(socket.id, roomId);
    socketToUser.set(socket.id, userId);
    socket.join(roomId);
    console.log(`[join] ${username} (ELO ${playerElo}) → room ${roomId}`);

    socket.emit("room_joined", {
      roomId,
      matchId: room.matchId,
      problem: room.problem,
      status: room.status,
      players: Array.from(room.players.values()).map((p) => ({ userId: p.userId, username: p.username, language: p.language, codeLength: p.codeLength, elo: p.elo })),
      matchStartedAt: room.matchStarted,
      matchDuration: MATCH_DURATION,
    });

    userToRoom.set(userId, roomId);

    if (room.players.size === 2) {
      room.status = "active";
      if (room.eloExpandTimer) { clearInterval(room.eloExpandTimer); room.eloExpandTimer = undefined; }
      const playerList = Array.from(room.players.values());
      try { await supabase.from("matches").update({ status: "active", player2_id: playerList[1].userId, started_at: new Date().toISOString() }).eq("id", room.matchId); } catch { /* local */ }

      const startedAt = Date.now();
      room.matchStarted = startedAt;

      io.to(roomId).emit("match_start", {
        players: playerList.map((p) => ({ userId: p.userId, username: p.username, language: p.language, elo: p.elo })),
        problem: room.problem, duration: MATCH_DURATION, startedAt,
      });

      room.matchTimer = setTimeout(async () => {
        if (room.status === "active") {
          console.log(`[timer] Room ${roomId} time up — AI evaluating`);
          await evaluateAndReveal(room);
        }
      }, MATCH_DURATION);

      console.log(`[match_start] Room ${roomId} — ${MATCH_DURATION / 60000}min | ELO: ${playerList[0].elo} vs ${playerList[1].elo}`);
    } else {
      socket.emit("waiting_for_opponent");
    }
  });

  // CODE UPDATE (anti-cheat: only broadcast length)
  socket.on("code_update", ({ code, language }: { code: string; language: string }) => {
    if (isSocketRateLimited(socket.id)) { socket.emit("error_msg", { message: "Rate limited. Slow down." }); return; }
    if (language !== "python" && language !== "java") return;
    const room = getRoomBySocket(socket.id);
    const userId = socketToUser.get(socket.id);
    if (!room || !userId || room.status !== "active") return;
    const player = room.players.get(userId);
    if (!player) return;
    if (isRateLimited(player)) { socket.emit("rate_limited", { message: "Max 5 updates/sec" }); return; }
    player.code = code; player.codeLength = code.length; player.language = language; player.lastUpdate = Date.now();
    socket.to(room.roomId).emit("opponent_code_length", { userId, codeLength: code.length, language });
  });

  // REQUEST DRAW
  socket.on("request_draw", () => {
    if (isSocketRateLimited(socket.id)) { socket.emit("error_msg", { message: "Rate limited. Slow down." }); return; }
    const room = getRoomBySocket(socket.id);
    const userId = socketToUser.get(socket.id);
    if (!room || !userId || room.status !== "active" || room.drawRequestedBy) return;
    const player = room.players.get(userId);
    if (!player) return;
    if (player.drawAttempts >= 3) {
      socket.emit("error_msg", { message: "Maximum 3 draw attempts allowed per match." });
      return;
    }
    player.drawAttempts++;
    room.drawRequestedBy = userId;
    socket.to(room.roomId).emit("draw_requested", { userId, username: player.username });
    setTimeout(() => {
      if (room.drawRequestedBy === userId) { room.drawRequestedBy = null; io.to(room.roomId).emit("draw_expired"); }
    }, 30_000);
  });

  // CONFIRM DRAW
  socket.on("confirm_draw", async () => {
    if (isSocketRateLimited(socket.id)) { socket.emit("error_msg", { message: "Rate limited. Slow down." }); return; }
    const room = getRoomBySocket(socket.id);
    if (!room || room.status !== "active" || !room.drawRequestedBy) return;
    room.drawRequestedBy = null;
    await evaluateAndReveal(room, "draw");
  });

  // REJECT DRAW
  socket.on("reject_draw", () => {
    if (isSocketRateLimited(socket.id)) return;
    const room = getRoomBySocket(socket.id);
    const userId = socketToUser.get(socket.id);
    if (!room) return;
    room.drawRequestedBy = null;
    const player = room.players.get(userId!);
    io.to(room.roomId).emit("draw_rejected", { username: player?.username ?? "Opponent" });
  });

  // REQUEST FINISH EARLY
  socket.on("request_finish", () => {
    if (isSocketRateLimited(socket.id)) return;
    const room = getRoomBySocket(socket.id);
    const userId = socketToUser.get(socket.id);
    if (!room || !userId || room.status !== "active" || room.finishRequestedBy) return;
    room.finishRequestedBy = userId;
    const player = room.players.get(userId);
    socket.to(room.roomId).emit("finish_requested", { userId, username: player?.username ?? "Opponent" });
    setTimeout(() => {
      if (room.finishRequestedBy === userId) { room.finishRequestedBy = null; io.to(room.roomId).emit("finish_expired"); }
    }, 30_000);
  });

  // CONFIRM FINISH EARLY
  socket.on("confirm_finish", async () => {
    if (isSocketRateLimited(socket.id)) return;
    const room = getRoomBySocket(socket.id);
    if (!room || room.status !== "active" || !room.finishRequestedBy) return;
    room.finishRequestedBy = null;
    console.log(`[match_end] Room ${room.roomId} ended early by mutual agreement.`);
    await evaluateAndReveal(room);
  });

  // REJECT FINISH EARLY
  socket.on("reject_finish", () => {
    if (isSocketRateLimited(socket.id)) return;
    const room = getRoomBySocket(socket.id);
    const userId = socketToUser.get(socket.id);
    if (!room) return;
    room.finishRequestedBy = null;
    const player = room.players.get(userId!);
    io.to(room.roomId).emit("finish_rejected", { username: player?.username ?? "Opponent" });
  });

  // CHAT (plain text — rendered safely in React without dangerouslySetInnerHTML)
  socket.on("chat_message", ({ message }: { message: string }) => {
    if (isSocketRateLimited(socket.id)) return;
    const room = getRoomBySocket(socket.id);
    const userId = socketToUser.get(socket.id);
    if (!room || !userId || typeof message !== "string") return;
    const player = room.players.get(userId);
    if (!player) return;
    const safe = message.trim().slice(0, 200);
    if (!safe) return;
    io.to(room.roomId).emit("chat_message", { userId, username: player.username, message: safe, timestamp: Date.now() });
  });

  // HUB CHAT (identity & membership verified)
  socket.on("join_node_chat", async ({ code }: { code: string }) => {
    if (typeof code !== "string" || !code.trim()) return;
    const userId = socket.data.userId as string;
    const username = socket.data.username as string;
    const codeUpper = code.trim().toUpperCase();
    try {
      const { data: node } = await supabase.from("nodes").select("id").eq("code", codeUpper).maybeSingle();
      if (!node) return;
      const { data: mem } = await supabase.from("node_memberships")
        .select("role").eq("node_id", node.id).eq("user_id", userId).maybeSingle();
      if (!mem) return;
      const nodeRoom = `node_${codeUpper}`;
      socket.join(nodeRoom);
      socket.data.joinedNodes = socket.data.joinedNodes || new Set<string>();
      (socket.data.joinedNodes as Set<string>).add(codeUpper);
      socket.data.nodeRoles = socket.data.nodeRoles || new Map<string, string>();
      (socket.data.nodeRoles as Map<string, string>).set(codeUpper, mem.role);
      console.log(`[hub] ${username} joined socket channel ${nodeRoom}`);
      socket.to(nodeRoom).emit("node_activity", { username, status: "online" });
    } catch (err) {
      console.error("[hub-join-error]", err);
    }
  });

  socket.on("node_chat_message", ({ code, message }: { code: string; message: string }) => {
    if (typeof code !== "string" || typeof message !== "string") return;
    const codeUpper = code.trim().toUpperCase();
    const joinedNodes = socket.data.joinedNodes as Set<string> | undefined;
    if (!joinedNodes?.has(codeUpper)) return;
    const username = socket.data.username as string;
    const safe = message.trim().slice(0, 500);
    if (!safe) return;
    io.to(`node_${codeUpper}`).emit("node_chat_message", { username, message: safe, timestamp: Date.now() });
  });

  socket.on("node_broadcast_update", ({ code }: { code: string }) => {
    if (typeof code !== "string") return;
    const codeUpper = code.trim().toUpperCase();
    const nodeRoles = socket.data.nodeRoles as Map<string, string> | undefined;
    if (nodeRoles?.get(codeUpper) !== "ADMIN") return;
    io.to(`node_${codeUpper}`).emit("node_broadcast_update");
  });

  // DISCONNECT
  socket.on("disconnect", () => {
    const ip = socket.handshake.address;
    trackConnection(ip, false);
    const room = getRoomBySocket(socket.id);
    const userId = socketToUser.get(socket.id);
    console.log(`[disconnect] ${socket.id}`);
    if (room && userId) {
      const player = room.players.get(userId);
      const snapshotPlayers = Array.from(room.players.values());
      room.players.delete(userId);
      socketToRoom.delete(socket.id);
      socketToUser.delete(socket.id);
      userToRoom.delete(userId);
      if (room.status === "active" && player) {
        const remaining = Array.from(room.players.values())[0];
        socket.to(room.roomId).emit("opponent_disconnected", {
          username: player.username,
          message: `${player.username} disconnected. You win by forfeit!`,
        });
        setTimeout(async () => {
          if (room.status !== "completed" && !room.players.has(userId)) {
            room.status = "completed";
            if (room.matchTimer) { clearTimeout(room.matchTimer); room.matchTimer = undefined; }
            if (remaining && snapshotPlayers.length === 2) {
              const p1 = snapshotPlayers[0];
              const winner: "player1" | "player2" = remaining.userId === p1.userId ? "player1" : "player2";
              const eloDeltas: Record<string, number> = {};
              try {
                // Idempotency: only mark completed if not already completed
                const { data: existing } = await supabase.from("matches").select("status").eq("id", room.matchId).single();
                if (existing?.status === "completed") {
                  console.log(`[forfeit] Match ${room.matchId} already completed, skipping duplicate`);
                } else {
                  await supabase.from("matches").update({
                    status: "completed",
                    winner,
                    player1_code: snapshotPlayers[0].code,
                    player2_code: snapshotPlayers[1].code,
                    player1_lang: snapshotPlayers[0].language,
                    player2_lang: snapshotPlayers[1].language,
                    ended_at: new Date().toISOString(),
                  }).eq("id", room.matchId);
                  const { winnerDelta, loserDelta } = await callEloUpdate(room.matchId, remaining.userId, userId, false);
                  eloDeltas[remaining.userId] = winnerDelta;
                  eloDeltas[userId] = loserDelta;
                }
              } catch (err) {
                console.error("[forfeit-error]", err);
              }
              io.to(room.roomId).emit("reveal", {
                winner,
                explanation: `${player.username} disconnected. ${remaining.username} wins by forfeit.`,
                evaluations: {},
                eloDeltas,
                players: snapshotPlayers.map((p) => ({
                  userId: p.userId,
                  username: p.username,
                  code: p.code,
                  language: p.language,
                  elo: p.elo,
                })),
              });
            }
            setTimeout(() => cleanupRoom(room.roomId), 15_000);
          }
        }, 5000);
      } else if (room.players.size === 0) {
        cleanupRoom(room.roomId);
      }
    }
  });
});

// ── Start ──────────────────────────────────────────────────────────────────

const PORT = process.env.PORT || 3001;
httpServer.listen(PORT, () => console.log(`\n🚀 clashvers server started → http://localhost:${PORT}\n`));


