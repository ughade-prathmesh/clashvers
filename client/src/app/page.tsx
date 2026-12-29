'use client';

import { useState, useEffect, useRef, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { API_URL, getStoredSession, saveSession, clearSession, getAuthHeaders } from '@/lib/auth';
import { useSocket } from '@/hooks/useSocket';
import { Sword, BarChart2, Trophy, User, LogOut, X, Eye, EyeOff } from 'lucide-react';

const COMMON_PASSWORDS = ["password", "12345678", "qwertyui", "123456789", "1234567890", "password123", "qwerty123", "11111111", "admin123", "letmein123", "welcome123", "monkey123", "dragon123", "master123"];

export default function HomePage() {
  return (
    <Suspense fallback={<div className="h-full flex items-center justify-center"><div className="w-8 h-8 border-2 border-red-500 border-t-transparent rounded-full animate-spin" /></div>}>
      <HomePageContent />
    </Suspense>
  );
}

function HomePageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [finding, setFinding] = useState(false);
  const [error, setError] = useState('');
  const [playerStats, setPlayerStats] = useState<{ elo: number; wins: number; losses: number } | null>(null);
  const [checked, setChecked] = useState(false);
  const [cancelled, setCancelled] = useState(false);

  // Pending room info for matchmaking when socket isn't connected yet
  const [pendingRoom, setPendingRoom] = useState<{ roomId: string; username: string } | null>(null);

  // Use socket for real-time ELO updates and matchmaking
  const { connected, gameState, joinRoom } = useSocket();

  const loginParam = searchParams.get('login');

  useEffect(() => {
    const session = getStoredSession();
    if (session) {
      setUserId(session.userId);
      setUsername(session.username);
      fetchStats(session.userId);
    }
    setChecked(true);
    setLoading(false);
  }, []);

  // Join pending room when socket becomes connected
  useEffect(() => {
    if (connected && pendingRoom && joinRoom && userId) {
      console.log('[matchmaking] Socket connected, joining pending room:', pendingRoom.roomId);
      joinRoom(pendingRoom.roomId, userId, pendingRoom.username);
      setPendingRoom(null); // Clear pending room after join attempt
    }
  }, [connected, pendingRoom, joinRoom, userId]);

  // Refresh ELO after match completes (detected via gameState status change)
  useEffect(() => {
    if (!userId || !connected) return;
    // When match status changes to 'revealed' (just completed), refetch ELO
    if (gameState.status === 'revealed') {
      const timeoutId = setTimeout(() => {
        fetchStats(userId);
      }, 500);
      return () => clearTimeout(timeoutId);
    }
  }, [userId, connected, gameState.status]);

  // Socket listeners for matchmaking state changes
  useEffect(() => {
    if (!userId) return;

    const handleMatchStart = () => {
      // Navigate to battle page when match is active (even during cancel)
      if (finding && gameState.status === 'active') {
        // Get roomId from gameState and navigate to battle
        const roomId = gameState.roomId;
        if (roomId) router.replace(`/battle/${roomId}`);
      }
    };

    // Listen for socket connection events to detect match progress
    if (connected && finding) {
      const unsubscribe = () => {}; // no-op placeholder
    }

    // Match start triggers navigation to battle room
    if (gameState.status === 'active' && finding && gameState.roomId) {
      const matchStartTimer = setTimeout(() => {
        router.replace(`/battle/${gameState.roomId}`);
      }, 300);
      return () => clearTimeout(matchStartTimer);
    }
  }, [userId, connected, finding, gameState.status, gameState.roomId, router]);

  useEffect(() => {
    if (!checked) return;
    // Logged-out visitors without ?login=1 go to landing page
    if (!userId && !loginParam) {
      window.location.href = '/landing.html';
    }
  }, [checked, userId, loginParam]);

  // Handle browser back/close during matchmaking
  useEffect(() => {
    if (!userId || !finding) return;

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      handleCancelMatchmaking();
      // Modern browsers ignore the return value, but set it anyway for older browsers
      e.preventDefault();
      e.returnValue = '';
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [finding, userId]);

  async function fetchStats(uid: string) {
    try {
      const res = await fetch(`${API_URL}/profile/${uid}`, { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setPlayerStats(data);
        // If ELO is still default 1000, try refreshing from server
        if (data.elo === 1000) {
          // Could be new player - that's fine, keep current value
        }
      }
    } catch { }
  }

// Password validation (client-side, mirrors backend rules)
  function getPasswordError(pw: string, uname: string): string {
    if (pw.length < 8) return "Use at least 8 characters";
    if (pw.length > 128) return "Password cannot exceed 128 characters";
    if (uname && pw.toLowerCase() === uname.toLowerCase()) return "Password cannot be the same as your username";
    if (COMMON_PASSWORDS.includes(pw.toLowerCase())) return "This password is too common. Choose a stronger one.";
    return "";
  }

  async function handleAuth(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    // Clear old errors when editing
    const pwdErr = getPasswordError(password, username.trim());
    setPasswordError(authMode === 'register' ? pwdErr : '');

    if (!username.trim() || !password.trim()) {
      setError('Username and Password are required');
      return;
    }

    if (authMode === 'register') {
      if (pwdErr) {
        setError(pwdErr);
        setLoading(false);
        return;
      }
    }

    setLoading(true);
    try {
      const endpoint = authMode === 'login' ? '/auth/login' : '/auth/register';
      const res = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password: password.trim() }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Authentication failed');
        setLoading(false);
        return;
      }

      saveSession({ token: data.token, userId: data.userId, username: data.username });
      setUserId(data.userId);
      setUsername(data.username);
      setPlayerStats({ elo: data.elo || 1000, wins: 0, losses: 0 });
      fetchStats(data.userId);
      setLoading(false);
    } catch {
      setError('Connection error. Is the server running?');
      setLoading(false);
    }
  }

  function handleLogout() {
    clearSession();
    setUserId(null);
    setPlayerStats(null);
    setUsername('');
    setPassword('');
    router.push('/?login=1');
  }

  async function handleFindMatch() {
    setFinding(true);
    setError('');
    setCancelled(false);

    try {
      const res = await fetch(`${API_URL}/room/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
        body: JSON.stringify({}),
        cache: 'no-store'
      });
      if (res.status === 401) {
        clearSession();
        setUserId(null);
        setPlayerStats(null);
        setError('Session expired. Please log in again.');
        setFinding(false);
        return;
      }
      const data = await res.json();
      if (data.roomId) {
        console.log('[matchmaking] Room created/joined:', data.roomId, data.joined ? 'joined existing' : 'created new');
        // Join the room via Socket.IO so match_start event can fire
        if (connected && joinRoom) {
          joinRoom(data.roomId, userId!, username || 'Player');
          console.log('[matchmaking] Socket.IO join_room emitted for', data.roomId);
        } else {
          console.log('[matchmaking] Socket not connected, storing pending room');
          setPendingRoom({ roomId: data.roomId, username: username || 'Player' });
        }
        // Stay on lobby page showing waiting screen; socket will navigate to battle on match_start
      } else if (data.error) {
        setError(data.error);
        setFinding(false);
      } else {
        setError('Server error — try again');
        setFinding(false);
      }
    } catch (err) {
      console.error('[matchmaking] Network error:', err);
      setError('Cannot reach server. Check connection and retry.');
      setFinding(false);
    }
  }

  async function handleCancelMatchmaking() {
    setFinding(false);
    setCancelled(false);
    try {
      await fetch(`${API_URL}/room/leave`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
        cache: 'no-store'
      });
    } catch (err) {
      // Server disconnected — still return to lobby
      console.error('[matchmaking] Cancel error (server may be down):', err);
    }
    setPendingRoom(null); // Clear pending room on cancel
    router.push('/');
  }

  // Wait for login check before rendering
  if (!checked) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Logged-out without ?login=1 → redirecting to landing
  if (!userId && !loginParam) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col relative overflow-x-hidden bg-[#050000]">
      {/* Full-screen background image */}
      <div
        className="fixed inset-0 bg-cover bg-center bg-no-repeat pointer-events-none"
        style={{ backgroundImage: "url('/Background.png')" }}
      />
      {/* Dark tint overlay */}
      <div className="absolute inset-0 pointer-events-none" style={{ background: 'rgba(3,0,0,0.68)' }} />
      {/* Subtle grid */}
      <div className="absolute inset-0 grid-bg opacity-20 pointer-events-none" />
      {/* Red glow at bottom center */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[700px] h-48 bg-red-600/20 blur-3xl rounded-full pointer-events-none" />

      {/* Top Transparent Navbar */}
      <nav className="relative z-40 h-16 w-full flex justify-end items-center gap-8 px-8 bg-transparent border-none">
        <button
          onClick={() => router.push('/hub')}
          className="text-xs font-medium uppercase tracking-wider text-slate-400 hover:text-white transition-colors relative pb-1 after:absolute after:bottom-0 after:left-0 after:w-0 after:h-0.5 after:bg-red-500 hover:after:w-full after:transition-all flex items-center gap-2 bg-transparent border-none cursor-pointer"
        >
          <User className="w-4 h-4" /> Community Hub
        </button>
        <button
          onClick={() => router.push('/career')}
          className="text-xs font-medium uppercase tracking-wider text-slate-400 hover:text-white transition-colors relative pb-1 after:absolute after:bottom-0 after:left-0 after:w-0 after:h-0.5 after:bg-red-500 hover:after:w-full after:transition-all flex items-center gap-2 bg-transparent border-none cursor-pointer"
        >
          <BarChart2 className="w-4 h-4" /> Career
        </button>
        <button
          onClick={() => router.push('/leaderboard')}
          className="text-xs font-medium uppercase tracking-wider text-slate-400 hover:text-white transition-colors relative pb-1 after:absolute after:bottom-0 after:left-0 after:w-0 after:h-0.5 after:bg-red-500 hover:after:w-full after:transition-all flex items-center gap-2 bg-transparent border-none cursor-pointer"
        >
          <Trophy className="w-4 h-4" /> Leaderboard
        </button>
        {userId ? (
          <button
            onClick={handleLogout}
            className="text-xs font-medium uppercase tracking-wider text-slate-400 hover:text-white transition-colors relative pb-1 after:absolute after:bottom-0 after:left-0 after:w-0 after:h-0.5 after:bg-red-500 hover:after:w-full after:transition-all flex items-center gap-2 bg-transparent border-none cursor-pointer"
          >
            <LogOut className="w-4 h-4" /> Log Out
          </button>
        ) : (
          <button
            onClick={() => router.push('/?login=1')}
            className="text-xs font-medium uppercase tracking-wider text-slate-400 hover:text-white transition-colors relative pb-1 after:absolute after:bottom-0 after:left-0 after:w-0 after:h-0.5 after:bg-red-500 hover:after:w-full after:transition-all flex items-center gap-2 bg-transparent border-none cursor-pointer"
          >
            <LogOut className="w-4 h-4" /> Login
          </button>
        )}
      </nav>

      {/* Main Content Centered */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 py-8 text-center">
        <div className="flex flex-col items-center gap-6 w-full max-w-[440px] mx-auto">
          {/* Logo */}
          <div className="animate-float">
            <div className="text-7xl font-bold tracking-tight drop-shadow-2xl">
              <span className="text-white">clash</span>
              <span style={{ color: 'var(--accent-red)', textShadow: '0 0 40px rgba(255,0,60,0.6)' }}>verse</span>
            </div>
            <div className="text-sm tracking-[0.5em] uppercase mt-3 font-medium" style={{ color: 'var(--text-muted)' }}>
              1v1 Real-Time Coding PvP
            </div>
          </div>

          {!userId ? (
            /* ── Login / Register Card ── */
            <div
              className="w-full rounded-3xl shadow-2xl"
              style={{
                background: 'rgba(10,0,0,0.75)',
                border: '1px solid rgba(255,0,60,0.25)',
                backdropFilter: 'blur(20px)',
                boxShadow: '0 0 60px rgba(255,0,60,0.1), inset 0 1px 0 rgba(255,255,255,0.05)',
                padding: '2rem',
              }}
            >
              {/* Back to home (landing page) */}
              <a
                href="/landing.html"
                style={{
                  color: 'rgba(255,255,255,0.45)',
                  fontSize: 14,
                  textDecoration: 'none',
                  marginBottom: 16,
                  display: 'inline-block',
                  transition: 'color 0.2s',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.color = 'rgba(255,255,255,0.8)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.color = 'rgba(255,255,255,0.45)'; }}
              >
                ← Back to home
              </a>

              {/* Top accent line */}
              <div className="h-0.5 w-24 mx-auto mb-8 rounded-full" style={{ background: 'linear-gradient(90deg, transparent, var(--accent-red), transparent)' }} />

              <h2 className="text-3xl font-bold text-white mb-8 uppercase tracking-[0.2em] text-center">
                {authMode === 'login' ? 'Welcome Back' : 'Create Account'}
              </h2>

              <form onSubmit={handleAuth} className="flex flex-col gap-5">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs uppercase tracking-widest font-bold" style={{ color: 'var(--text-muted)' }}>Username</label>
                  <input
                    type="text"
                    placeholder="Enter your username"
                    value={username}
                    onChange={e => { setUsername(e.target.value); setError(''); if (authMode === 'register') setPasswordError(getPasswordError(password, e.target.value)); }}
                    className="w-full px-5 py-4 rounded-xl text-white outline-none text-base transition-all"
                    style={{
                      background: 'rgba(255,255,255,0.04)',
                      border: '1px solid rgba(255,0,60,0.2)',
                      fontFamily: 'JetBrains Mono, monospace',
                    }}
                    onFocus={e => e.target.style.borderColor = 'rgba(255,0,60,0.6)'}
                    onBlur={e => e.target.style.borderColor = 'rgba(255,0,60,0.2)'}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs uppercase tracking-widest font-bold" style={{ color: 'var(--text-muted)' }}>Password</label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter your password"
                      value={password}
                      onChange={e => { setPassword(e.target.value); setError(''); if (authMode === 'register') setPasswordError(getPasswordError(e.target.value, username.trim())); }}
                      className="w-full px-5 py-4 rounded-xl text-white outline-none text-base transition-all pr-14"
                      style={{
                        background: 'rgba(255,255,255,0.04)',
                        border: '1px solid rgba(255,0,60,0.2)',
                        fontFamily: 'JetBrains Mono, monospace',
                      }}
                      onFocus={e => e.target.style.borderColor = 'rgba(255,0,60,0.6)'}
                      onBlur={e => e.target.style.borderColor = 'rgba(255,0,60,0.2)'}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
                      style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                  {authMode === 'register' && password && (
                    <p className={`text-xs ${passwordError ? 'text-red-400' : 'text-green-400'}`}>
                      {passwordError || "✓ Password looks good"}
                    </p>
                  )}
                </div>

                {error && (
                  <p className="text-red-400 text-sm text-left bg-red-400/5 px-4 py-3 rounded-xl border border-red-500/25">
                    ⚠ {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-4 mt-4 rounded-xl font-bold text-white text-lg tracking-widest uppercase transition-all hover:brightness-110 disabled:opacity-50 active:scale-[0.98]"
                  style={{
                    background: 'linear-gradient(135deg, #cc0000, #ff003c)',
                    boxShadow: '0 4px 30px rgba(255,0,60,0.4)',
                  }}
                >
                  {loading ? 'Authenticating...' : authMode === 'login' ? '⚔ Login' : '⚔ Sign Up'}
                </button>
              </form>

              <div className="h-px my-7 mx-4" style={{ background: 'rgba(255,255,255,0.06)' }} />

              <button
                onClick={() => { setAuthMode(authMode === 'login' ? 'register' : 'login'); setError(''); }}
                className="text-sm font-medium transition-colors block w-full text-center tracking-wide hover:text-white"
                style={{ color: 'var(--text-muted)' }}
              >
                {authMode === 'login' ? "Don't have an account? Sign up →" : "Already have an account? Login →"}
              </button>
            </div>

          ) : (
            /* ── Logged-In Card ── */
            <div
              className="w-full rounded-3xl flex flex-col items-center gap-6 shadow-2xl"
              style={{
                background: 'rgba(10,0,0,0.78)',
                border: '1px solid rgba(255,0,60,0.25)',
                backdropFilter: 'blur(20px)',
                boxShadow: '0 0 60px rgba(255,0,60,0.12), inset 0 1px 0 rgba(255,255,255,0.05)',
                padding: '1.75rem 1.5rem',
              }}
            >
              {/* Player badge */}
              <div className="flex flex-col items-center gap-2">
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center text-xl mb-1"
                  style={{ background: 'linear-gradient(135deg, #3a0000, #660000)', border: '2px solid rgba(255,0,60,0.4)', boxShadow: '0 0 20px rgba(255,0,60,0.2)' }}
                >
                  <Sword className="w-6 h-6 text-white" />
                </div>
                <span className="text-xs uppercase tracking-[0.3em]" style={{ color: 'var(--text-muted)' }}>Authenticated Player</span>
                <span className="text-4xl font-bold text-white tracking-tight">{username}</span>
              </div>

              {/* ELO display - centred, no Wins/Losses in lobby */}
              {userId && (
                <div className="flex flex-col items-center gap-2 w-full my-4">
                  <span className="text-xs uppercase tracking-[0.3em]" style={{ color: 'var(--text-muted)' }}>ELO</span>
                  <span className="text-5xl font-mono font-bold" style={{ color: 'var(--accent-red)', textShadow: '0 0 30px rgba(255,0,60,0.5)' }}>
                    {playerStats?.elo ?? '—'}
                  </span>
                </div>
              )}

              {/* Find Match / Waiting screen */}
              {finding ? (
                <div className="flex flex-col items-center gap-6 w-full">
                  {/* Spinner */}
                  <div className="w-12 h-12 border-2 border-white/10 border-t-red-500 rounded-full animate-spin" />
                  <p className="text-sm font-medium tracking-widest uppercase animate-pulse" style={{ color: '#c9c9c9' }}>Waiting for challenger…</p>
                  {/* Return to lobby / Cancel */}
                  <button
                    type="button"
                    onClick={handleCancelMatchmaking}
                    style={{
                      display: "block",
                      width: 240,
                      height: 48,
                      margin: "0 auto",
                      padding: 0,
                      whiteSpace: "nowrap",
                      textAlign: "center",
                      lineHeight: "46px",
                      fontSize: 15,
                      letterSpacing: "0.1em",
                      borderRadius: 12,
                      border: "1px solid #5a1a22",
                      background: "#1a0809",
                      color: "#fff",
                      cursor: "pointer",
                    }}
                  >
                    RETURN TO LOBBY
                  </button>
                </div>
              ) : (
                <button
                  onClick={handleFindMatch}
                  disabled={finding || cancelled}
                  className="w-full h-[56px] rounded-2xl font-bold text-white text-xl tracking-widest uppercase transition-all disabled:opacity-50 hover:brightness-110 active:scale-[0.98]"
                  style={{
                    background: 'linear-gradient(135deg, #cc0000, #ff003c)',
                    boxShadow: '0 6px 40px rgba(255,0,60,0.45)',
                    letterSpacing: '0.15em',
                  }}
                >
                  <span className="flex items-center justify-center gap-3">
                    <Sword className="w-6 h-6" /> Find Match
                  </span>
                </button>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}