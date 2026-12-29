'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { useSocket } from '@/hooks/useSocket';
import { getStoredSession } from '@/lib/auth';
import { Handshake, Send, Clock, Terminal, ShieldAlert, CheckCircle2, MessageSquare, Trophy, Play } from 'lucide-react';
import clsx from 'clsx';

type ClassValue = string | number | boolean | null | undefined | Object | Array<ClassValue>;
function cn(...inputs: ClassValue[]) { return clsx(inputs); }

const MonacoEditor = dynamic(() => import('@monaco-editor/react'), {
  ssr: false,
  loading: () => <div className="flex items-center justify-center h-full text-slate-500 text-sm bg-[#0a0a0a]">Loading editor…</div>,
});

const LANGUAGES = ['python', 'java'];

const STARTER: Record<string, string> = {
  java: `public class Main {
    public static void main(String[] args) {
        // Prints text to the console
        System.out.println("Hello, World!");
    }
}`,
  python: `# Print text
print("Hello, World!")`,
};

const editorOptions = {
  fontSize: 16,
  fontFamily: 'JetBrains Mono, monospace',
  minimap: { enabled: false },
  scrollBeyondLastLine: false,
  lineNumbers: 'on' as const,
  padding: { top: 12 },
  wordWrap: 'on' as const,
  smoothScrolling: true,
  cursorBlinking: 'smooth' as const,
  lineHeight: 22,
  renderLineHighlight: 'all' as const,
  readOnly: false,
};

function fmtTime(s: number) {
  const m = String(Math.floor(s / 60)).padStart(2, '0');
  const sec = String(s % 60).padStart(2, '0');
  return `${m}:${sec}`;
}

function formatText(text: string) {
  const parts = text.split(/(`[^`]+`)/g);
  return parts.map((part, i) => {
    if (part.startsWith('`') && part.endsWith('`')) {
      return <code key={i} className="bg-white/10 px-1.5 py-0.5 rounded text-white font-mono text-[14px]">{part.slice(1, -1)}</code>;
    }
    return part;
  });
}

export default function BattlePage() {
  const { roomId } = useParams<{ roomId: string }>();
  const router = useRouter();

  // Per-language code storage so switching languages preserves typed code
  const codeByLangRef = useRef<Record<string, string>>({});

  const [myCode, setMyCode] = useState('');
  const [myLang, setMyLang] = useState('python');
  const [userId, setUserId] = useState('');
  const [username, setUsername] = useState('');
  const [chatInput, setChatInput] = useState('');
  const [playerIdx, setPlayerIdx] = useState<0 | 1 | null>(null);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);

  // Restore userId/username from session storage on mount (for reconnects)
  useEffect(() => {
    const session = getStoredSession();
    if (session) {
      setUserId(session.userId);
      setUsername(session.username);
    }
  }, []);

  const [showDrawConfirm, setShowDrawConfirm] = useState(false);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const submitKeepRef = useRef<HTMLButtonElement>(null);
  const submitDialogRef = useRef<HTMLDivElement>(null);

  const lastSendRef = useRef(0);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const { connected, gameState, joinRoom, sendCodeUpdate, requestDraw, confirmDraw, rejectDraw, requestFinish, confirmFinish, rejectFinish, sendChat } = useSocket();

  // Initialize current language code when the room starts (once per match)
  // Also rejoin the room after socket reconnect or page refresh
  useEffect(() => {
    if (!userId || !username || !connected || !roomId) return;
    // If we're in an active match, just rejoin without changing code
    if (gameState.status === 'active') {
      joinRoom(roomId, userId, username, myLang);
      return;
    }
    // Load the code for the current language (starter if not yet typed)
    if (!(myLang in codeByLangRef.current)) {
      codeByLangRef.current[myLang] = STARTER[myLang];
    }
    setMyCode(codeByLangRef.current[myLang]);
    joinRoom(roomId, userId, username, myLang);
  }, [userId, username, connected, roomId, gameState.status, joinRoom, myLang]);

  // Switch language: save current code, load the other language's code
  const handleLanguageChange = (lang: string) => {
    // Save current code before switching
    codeByLangRef.current[myLang] = myCode;
    // Load the new language's code (starter if never typed)
    const newCode = codeByLangRef.current[lang] ?? STARTER[lang] ?? '';
    codeByLangRef.current[lang] = newCode;
    setMyLang(lang);
    setMyCode(newCode);
  };

  // Reset per-language code when a new match starts (status goes from revealed/waiting back to idle)
  useEffect(() => {
    if (gameState.status === 'idle' && gameState.roomId === null) {
      // New match starting - reset language code storage
      // But don't reset if we're just re-rendering
    }
  }, [gameState.status, gameState.roomId]);

  useEffect(() => {
    if (gameState.players.length >= 1 && userId) {
      const idx = gameState.players.findIndex(p => p.userId === userId);
      if (idx !== -1) setPlayerIdx(idx as 0 | 1);
    }
  }, [gameState.players, userId]);

  useEffect(() => {
    if (gameState.status !== 'active' || !gameState.matchStartedAt || gameState.errorMessage) return;
    const tick = () => {
      const elapsed = Date.now() - gameState.matchStartedAt!;
      const left = Math.max(0, Math.floor((gameState.matchDuration - elapsed) / 1000));
      setTimeLeft(left);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [gameState.status, gameState.matchStartedAt, gameState.matchDuration]);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [gameState.chatMessages]);

  const handleCodeChange = useCallback((code: string | undefined) => {
    if (!code) return;
    setMyCode(code);
    const now = Date.now();
    if (now - lastSendRef.current >= 200 && gameState.status === 'active') {
      lastSendRef.current = now;
      sendCodeUpdate(code, myLang);
    }
  }, [gameState.status, myLang, sendCodeUpdate]);

  useEffect(() => {
    if (gameState.status === 'active') sendCodeUpdate(myCode, myLang);
  }, [gameState.status, myLang, myCode, sendCodeUpdate]);

  const handleChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    sendChat(chatInput.trim()); setChatInput('');
  };

  const opponent = gameState.players.find(p => p.userId !== userId);
  const me = gameState.players.find(p => p.userId === userId);
  const isRevealed = gameState.status === 'revealed';
  const revealedOpponent = gameState.revealData?.players.find(p => p.userId !== userId);
  const winner = gameState.revealData?.winner;
  const iWon = winner && winner !== 'draw' && playerIdx !== null
    ? (winner === 'player1' && playerIdx === 0) || (winner === 'player2' && playerIdx === 1)
    : false;

  const opponentTyping = !!opponent && gameState.opponentCodeLength > 0;
  const isAmber = timeLeft !== null && timeLeft < 300 && timeLeft >= 60;
  const isRed = timeLeft !== null && timeLeft < 60;
  const timerColor = isRed ? '#FF5A60' : isAmber ? '#FFA500' : '#ffffff';

  useEffect(() => {
    if (!showSubmitConfirm) return;
    submitKeepRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) { setShowSubmitConfirm(false); setSubmitError(null); return; }
      if (e.key !== 'Tab') return;
      const dialog = submitDialogRef.current;
      if (!dialog) return;
      const focusable = dialog.querySelectorAll<HTMLElement>('button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey) {
        if (document.activeElement === first) { e.preventDefault(); last.focus(); }
      } else {
        if (document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showSubmitConfirm, submitting]);

  const handleSubmitSolution = async () => {
    setSubmitting(true);
    setSubmitError(null);
    try {
      requestFinish();
      // Allow socket to emit; close after a short delay
      await new Promise(r => setTimeout(r, 300));
      setShowSubmitConfirm(false);
    } catch (err: any) {
      setSubmitError(err?.message || 'Submission failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (gameState.status === 'idle') return (
    <div className="h-full bg-[#0a0a0a] flex flex-col items-center justify-center gap-4">
      <div className="w-10 h-10 border-2 border-white/10 border-t-[#FFC629] rounded-full animate-spin" />
      <p className="text-slate-400 text-sm font-medium tracking-widest uppercase">{gameState.errorMessage ? gameState.errorMessage : (connected ? 'Entering Arena…' : 'Re-establishing uplink…')}</p>
    </div>
  );

  if (gameState.status === 'waiting') return (
    <div className="h-full bg-[#0a0a0a] flex flex-col items-center justify-center gap-8">
      <div className="flex flex-col items-center gap-2">
        <div className="text-6xl font-black tracking-tighter"><span className="text-white">clash</span><span className="text-red-600">verse</span></div>
        <div className="text-[10px] tracking-[0.6em] uppercase text-slate-500 font-bold ml-1">v3.0 Combat Protocol</div>
      </div>
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-2 border-white/5 border-t-[#FFC629] rounded-full animate-spin" />
        <p className="text-sm font-medium tracking-widest uppercase animate-pulse" style={{ color: '#c9c9c9' }}>Waiting for challenger…</p>
      </div>
      <button
        type="button"
        onClick={() => router.push('/')}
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
  );

  const ConfirmationModal = ({ title, desc, onConfirm, onCancel, confirmText, isDestructive = false }: any) => (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <div className="w-full max-w-sm bg-[#0a0a0a] border border-white/10 rounded-2xl p-6 shadow-2xl">
        <div className="flex items-center gap-3 mb-4">
          <div className={cn("p-2 rounded-lg", isDestructive ? "bg-red-500/10 text-red-500" : "bg-amber-500/10 text-amber-500")}><ShieldAlert size={20} /></div>
          <h3 className="text-lg font-bold text-white">{title}</h3>
        </div>
        <p className="text-slate-300 text-sm mb-6 leading-relaxed">{desc}</p>
        <div className="flex gap-3 mt-8">
          <button onClick={onCancel} className="flex-1 py-2.5 rounded-xl text-sm font-bold text-slate-400 hover:bg-white/5 transition-colors uppercase tracking-widest">Cancel</button>
          <button onClick={onConfirm} className={cn("flex-1 py-2.5 rounded-xl text-sm font-bold text-white transition-all active:scale-95 uppercase tracking-widest",
            isDestructive ? "bg-red-600 hover:bg-red-500" : "bg-white/10 hover:bg-white/20")}>
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="h-full bg-[#0a0a0a] flex flex-col overflow-hidden text-slate-200" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '16px' }}>
      {gameState.aiEvaluating && !isRevealed && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/90 backdrop-blur-md">
          <Terminal size={60} className="text-red-600 animate-pulse mb-6" />
          <p className="text-white font-black text-2xl tracking-[0.2em] uppercase">AI Combat Review</p>
          <div className="flex gap-2 my-4">
            {[0, 1, 2].map(i => <div key={i} className="w-1.5 h-1.5 rounded-full bg-red-600" style={{ animation: `pulse 1s ease-in-out ${i * 0.3}s infinite` }} />)}
          </div>
          <p className="text-slate-300 text-sm font-medium tracking-widest uppercase">Analyzing codebase efficiency & logic</p>
        </div>
      )}

      {isRevealed && (
        <div className="fixed inset-0 z-50 bg-[#050505] overflow-y-auto animate-in fade-in duration-500" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
          <div className="max-w-[1120px] mx-auto px-6 py-10 space-y-7">
            {/* Brand */}
            <h1 className="text-center text-3xl font-bold" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
              <span className="text-[#f5f5f5]">Clash</span><span className="text-[#ff4d55]">Verse</span>
            </h1>

            {/* Header: me | result | opponent */}
            <div className="grid grid-cols-1 md:grid-cols-3 items-center gap-6">
              {/* Me */}
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full flex items-center justify-center text-xl font-bold text-[#f5f5f5] shrink-0" style={{ background: '#ff4d55' }}>
                  {(username || 'U')[0].toUpperCase()}
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-sm text-[#a3a3a3]">You</span>
                  <span className="text-lg font-bold text-[#f5f5f5]">{username}</span>
                  {gameState.eloDeltas?.[userId] !== undefined && (
                    <span className="text-sm font-bold" style={{ color: (gameState.eloDeltas[userId] >= 0) ? '#ffd23f' : '#ff4d55' }}>
                      {(gameState.eloDeltas[userId] >= 0 ? '+' : '') + gameState.eloDeltas[userId]} ELO
                    </span>
                  )}
                </div>
              </div>

              {/* Result */}
              <div className="flex flex-col items-center gap-1">
                <span className="text-5xl font-black" style={{ color: '#ffd23f' }}>
                  {winner === 'draw' ? 'Draw' : iWon ? 'Win' : 'Loss'}
                </span>
                <span className="text-sm text-[#a3a3a3]">Final result</span>
              </div>

              {/* Opponent */}
              <div className="flex items-center gap-4 justify-end">
                <div className="flex flex-col gap-1 items-end">
                  <span className="text-sm text-[#a3a3a3]">Opponent</span>
                  <span className="text-lg font-bold text-[#f5f5f5]">{opponent?.username ?? '—'}</span>
                  {opponent && gameState.eloDeltas?.[opponent.userId] !== undefined && (
                    <span className="text-sm font-bold" style={{ color: (gameState.eloDeltas[opponent.userId] >= 0) ? '#ffd23f' : '#ff4d55' }}>
                      {(gameState.eloDeltas[opponent.userId] >= 0 ? '+' : '') + gameState.eloDeltas[opponent.userId]} ELO
                    </span>
                  )}
                </div>
                <div className="w-16 h-16 rounded-full flex items-center justify-center text-xl font-bold text-[#ff4d55] shrink-0" style={{ border: '2px solid #ff4d55', background: 'transparent' }}>
                  {(opponent?.username || '?')[0].toUpperCase()}
                </div>
              </div>
            </div>

            {/* Divider + verdict */}
            <div className="space-y-3">
              <div className="flex">
                <div className="h-px flex-1" style={{ background: '#ff4d55' }} />
                <div className="h-px flex-1" style={{ background: '#3a1418' }} />
              </div>
              <p className="text-center text-base text-[#a3a3a3]">{gameState.revealData?.explanation}</p>
            </div>

            {/* Cards — render in [me, opponent] order, match by userId */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
              {[{ userId, username, isMe: true }, { userId: opponent?.userId, username: opponent?.username, isMe: false }].map((player) => {
                const p = gameState.revealData?.players.find(pl => pl.userId === player.userId);
                if (!p) return null;
                const evalData = gameState.revealData?.evaluations?.[p.userId];
                const noCode = !p.code || p.code.trim().length === 0;
                return (
                  <div key={p.userId} className="rounded-[12px] border p-6 space-y-4 flex flex-col" style={{ background: '#101010', borderColor: '#3a1418' }}>
                    <div className="flex items-center justify-between">
                      <span className="text-base font-bold" style={{ color: '#ff4d55', fontFamily: 'JetBrains Mono, monospace' }}>{p.username}.{p.language === 'python' ? 'py' : 'java'}</span>
                      {noCode && <span className="text-xs font-bold px-3 py-1 rounded-full" style={{ background: '#ffd23f', color: '#050505' }}>No code written</span>}
                    </div>
                    <div className="rounded-[8px] border overflow-hidden" style={{ borderColor: '#3a1418', background: '#050505' }}>
                      <pre className="p-4 text-sm leading-relaxed overflow-x-auto" style={{ fontFamily: 'JetBrains Mono, monospace', color: '#f5f5f5', margin: 0 }}>
                        {p.code.split('\n').map((line, i) => (
                          <div key={i} className="flex gap-4">
                            <span className="select-none text-right w-6 shrink-0" style={{ color: '#a3a3a3' }}>{i + 1}</span>
                            <span className="whitespace-pre">{line || ' '}</span>
                          </div>
                        ))}
                      </pre>
                    </div>
                    <div className="space-y-3">
                      <div className="flex gap-4">
                        <span className="text-sm font-bold shrink-0 w-24" style={{ color: '#a3a3a3' }}>Assessment</span>
                        <span className="text-sm text-[#f5f5f5]">{evalData?.feedback}</span>
                      </div>
                      <div className="flex gap-4">
                        <span className="text-sm font-bold shrink-0 w-24" style={{ color: '#a3a3a3' }}>Improve</span>
                        <span className="text-sm text-[#f5f5f5]">{evalData?.improvements}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Back to lobby */}
            <div className="flex justify-center pt-2">
              <button onClick={() => router.push('/')} className="min-h-[44px] px-8 py-3 rounded-[10px] text-base font-bold" style={{ background: '#ffd23f', color: '#050505' }}>
                Back to lobby
              </button>
            </div>
          </div>
        </div>
      )}

      {showDrawConfirm && (
        <ConfirmationModal title="Offer Draw" desc="Request to end the match with no ELO change. This action is irreversible once accepted." confirmText="Send Offer"
          onConfirm={() => { requestDraw(); setShowDrawConfirm(false); }} onCancel={() => setShowDrawConfirm(false)} />
      )}
      {showSubmitConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => { if (!submitting) { setShowSubmitConfirm(false); setSubmitError(null); } }}>
          <div ref={submitDialogRef} onClick={e => e.stopPropagation()} className="w-[480px] max-w-[90vw] rounded-[20px] border-t-2 border-[#FFC629] bg-[#0f0f0f] p-8 shadow-2xl" style={{ boxSizing: 'border-box' }}>
            <div className="flex flex-col items-center text-center mb-6">
              <div className="w-16 h-16 mb-4 flex items-center justify-center" style={{ clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)', background: 'linear-gradient(135deg, #FFC629 0%, #FF8C00 100%)' }}>
                <CheckCircle2 size={32} className="text-[#0a0a0a]" />
              </div>
              <h3 className="text-[20px] font-bold text-white mb-2">Submit your solution?</h3>
              <p className="text-base text-slate-300 leading-relaxed">AI will check your code. You can't edit it after submitting.</p>
            </div>
            {submitError && <p className="text-sm text-red-400 text-center mb-4">{submitError}</p>}
            <div className="flex gap-3">
              <button ref={submitKeepRef} onClick={() => { setShowSubmitConfirm(false); setSubmitError(null); }} disabled={submitting}
                className="flex-1 min-h-[48px] rounded-xl border border-white/20 text-white text-base font-bold hover:bg-white/5 transition-colors disabled:opacity-50">
                Keep coding
              </button>
              <button onClick={handleSubmitSolution} disabled={submitting}
                className="flex-1 min-h-[48px] rounded-xl text-base font-bold text-[#0a0a0a] transition-all active:scale-95 disabled:opacity-50"
                style={{ background: 'linear-gradient(135deg, #FFC629 0%, #FF8C00 100%)' }}>
                {submitting ? 'Submitting…' : 'Submit solution'}
              </button>
            </div>
          </div>
        </div>
      )}

      {gameState.drawPending && gameState.drawRequesterName && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-[#0a0a0a] border border-amber-500/30 rounded-2xl p-8 shadow-[0_0_50px_rgba(245,158,11,0.15)] text-center">
            <Handshake size={48} className="text-amber-500 mx-auto mb-6" />
            <h3 className="text-xl font-black text-white mb-2 uppercase tracking-tighter italic">Draw Requested</h3>
            <p className="text-slate-300 text-sm mb-8">Challenger <span className="text-amber-500 font-bold uppercase">{gameState.drawRequesterName}</span> is offering a ceasefire.</p>
            <div className="flex gap-4">
              <button onClick={rejectDraw} className="flex-1 py-3 rounded-xl text-sm font-bold text-slate-500 border border-white/5 hover:bg-white/5 transition-colors uppercase tracking-widest">Reject</button>
              <button onClick={confirmDraw} className="flex-1 py-3 rounded-xl text-sm font-bold text-white bg-amber-600 hover:bg-amber-500 transition-all active:scale-95 uppercase tracking-widest shadow-[0_0_20px_rgba(245,158,11,0.2)]">Accept</button>
            </div>
          </div>
        </div>
      )}

      {gameState.finishPending && gameState.finishRequesterName && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-[#0a0a0a] border border-red-600/30 rounded-2xl p-8 shadow-[0_0_50px_rgba(220,38,38,0.15)] text-center">
            <Trophy size={48} className="text-red-600 mx-auto mb-6" />
            <h3 className="text-xl font-black text-white mb-2 uppercase tracking-tighter italic">Early Submission</h3>
            <p className="text-slate-300 text-sm mb-8">Challenger <span className="text-red-600 font-bold uppercase">{gameState.finishRequesterName}</span> has completed their task and requests immediate review.</p>
            <div className="flex gap-4">
              <button onClick={rejectFinish} className="flex-1 py-3 rounded-xl text-sm font-bold text-slate-500 border border-white/5 hover:bg-white/5 transition-colors uppercase tracking-widest">Deny</button>
              <button onClick={confirmFinish} className="flex-1 py-3 rounded-xl text-sm font-bold text-white bg-red-600 hover:bg-red-500 transition-all active:scale-95 uppercase tracking-widest shadow-[0_0_20px_rgba(245,158,11,0.2)]">Submit All</button>
            </div>
          </div>
        </div>
      )}

      {/* ── Top Bar ── 80px */}
      <header className="h-[80px] shrink-0 flex items-center justify-between px-5 bg-[#0a0a0a] border-b border-white/5 z-20" style={{ background: 'radial-gradient(ellipse at 20% 0%, rgba(255,198,41,0.08) 0%, transparent 50%), radial-gradient(ellipse at 80% 0%, rgba(255,90,96,0.08) 0%, transparent 50%), #0a0a0a' }}>
        <div className="flex items-center gap-3">
          <img src="/eagle-logo.svg" alt="ClashVerse" className="w-8 h-8" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
          <span className="text-lg font-black tracking-tighter italic"><span className="text-white">clash</span><span className="text-[#FF5A60]">verse</span></span>
        </div>

        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-black" style={{ background: '#FFC629', color: '#0a0a0a', clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)' }}>
              {username[0] || 'U'}
            </div>
            <div className="flex flex-col">
              <span className="text-base font-bold text-white">{username}</span>
              <span className="text-sm text-slate-300">{me?.elo ?? 1000} ELO</span>
            </div>
          </div>

          <div className="flex flex-col items-center">
            <div className="w-20 h-20 rounded-2xl border-2 flex items-center justify-center" style={{ borderColor: '#FFC629', background: 'linear-gradient(135deg, rgba(255,198,41,0.1) 0%, transparent 100%)' }}>
              <span className="text-xl font-black font-mono tracking-tighter" style={{ color: timerColor }}>
                {timeLeft !== null ? fmtTime(timeLeft) : '--:--'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex flex-col items-end">
              <span className="text-base font-bold text-white">{opponent?.username ?? 'Waiting...'}</span>
              <span className="text-sm text-slate-300">{opponent?.elo ?? '----'} ELO</span>
            </div>
            <div className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-black" style={{ background: '#FF5A60', color: '#0a0a0a', clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)' }}>
              {opponent?.username?.[0] || '?'}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button onClick={() => setShowDrawConfirm(true)} disabled={!!gameState.drawPending || gameState.drawAttempts >= 3}
            className="min-h-[44px] px-4 rounded-xl border border-white/10 text-slate-300 text-sm font-medium hover:bg-white/5 transition-all disabled:opacity-30 disabled:cursor-not-allowed">
            Offer draw
          </button>
          <button onClick={() => setShowSubmitConfirm(true)}
            className="min-h-[44px] px-5 rounded-xl text-sm font-bold text-[#0a0a0a] transition-all active:scale-95 shadow-[0_0_20px_rgba(255,198,41,0.3)]"
            style={{ background: 'linear-gradient(135deg, #FFC629 0%, #FF8C00 100%)' }}>
            Submit solution
          </button>
        </div>
      </header>

      {/* ── Main Content ── */}
      <main className="flex-1 min-h-0 p-4 gap-4 grid" style={{ gridTemplateColumns: 'minmax(300px, 25%) 1fr 280px', gridTemplateRows: '1fr' }}>
        {/* Left: Problem */}
        <div className="min-w-0 flex flex-col bg-[#0f0f0f] rounded-2xl border border-white/5 overflow-hidden" style={{ padding: '20px' }}>
          <div className="shrink-0 flex items-center gap-2 mb-3">
            <Terminal size={16} className="text-[#FFC629]" />
            <span className="text-lg font-bold text-white">Problem</span>
          </div>
          <div className="flex-1 min-h-0 overflow-y-auto space-y-4" style={{ paddingRight: '4px' }}>
            <div>
              <h2 className="text-[24px] font-bold text-white mb-2">{gameState.problem?.title}</h2>
              <div className="text-slate-300 text-base leading-relaxed">
                {gameState.problem ? formatText(gameState.problem.description) : 'Loading problem...'}
              </div>
            </div>
            {gameState.problem?.examples && (
              <div className="space-y-2">
                <div className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-2">Examples</div>
                <div className="bg-[#0a0a0a] rounded-xl border border-white/5 p-4 font-mono text-[14px] text-slate-300 leading-relaxed whitespace-pre-wrap">
                  {gameState.problem.examples}
                </div>
              </div>
            )}
            <div className="bg-[#FF5A60]/5 rounded-xl border border-[#FF5A60]/10 p-4">
              <div className="text-sm font-bold text-[#FF5A60] uppercase tracking-widest mb-2">Constraints</div>
              <p className="text-base text-slate-300">Time: O(n) preferred · Space: O(1) preferred</p>
            </div>
          </div>
        </div>

        {/* Center: Editor + Chat */}
        <div className="min-w-0 flex flex-col gap-4">
          <div className="flex-1 min-h-0 bg-[#0f0f0f] rounded-2xl border border-white/5 overflow-hidden flex flex-col" style={{ padding: '20px' }}>
            <div className="shrink-0 flex items-center gap-2 mb-3">
              <Terminal size={16} className="text-[#FFC629]" />
              <span className="text-lg font-bold text-white">Code Editor</span>
              <div className="ml-auto flex items-center gap-2">
                <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">Engine:</span>
                <select value={myLang} onChange={e => handleLanguageChange(e.target.value)}
                  className="bg-[#121212] border border-white/5 rounded-lg text-sm font-bold uppercase tracking-widest text-[#FFC629] px-3 py-1 outline-none hover:border-[#FFC629]/30 transition-colors min-h-[36px]">
                  {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
            </div>
            <div className="flex-1 min-h-0 rounded-xl overflow-hidden">
              <MonacoEditor height="100%" language={myLang} value={myCode} theme="vs-dark" onChange={handleCodeChange} options={editorOptions} />
            </div>
            {gameState.isRateLimited && (
              <div className="h-6 flex items-center justify-center gap-2 bg-amber-500/10 text-amber-500 text-sm font-black uppercase tracking-[0.2em] border-t border-amber-500/20 animate-pulse mt-2">
                Uplink Bandwidth Exceeded — Throttling active
              </div>
            )}
          </div>

          <div className="h-[210px] shrink-0 bg-[#0f0f0f] rounded-2xl border border-white/5 flex flex-col overflow-hidden" style={{ padding: '20px' }}>
            <div className="shrink-0 flex items-center gap-2 mb-3">
              <MessageSquare size={16} className="text-[#FF5A60]" />
              <span className="text-lg font-bold text-white">Chat</span>
              <span className="text-sm text-slate-400 ml-2">{opponent?.username ?? 'Opponent'} · Online</span>
              <div className="ml-auto w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-2 mb-3">
              {gameState.chatMessages.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full text-center text-slate-400">
                  <MessageSquare size={24} className="mb-2 opacity-50" />
                  <p className="text-sm">Say hi to your opponent</p>
                </div>
              )}
              {gameState.chatMessages.map((msg, i) => {
                const isMe = msg.userId === userId;
                return (
                  <div key={i} className={cn("flex flex-col max-w-[85%]", isMe ? "self-end items-end" : "self-start items-start")}>
                    <div className={cn("text-sm font-bold uppercase tracking-widest mb-1 px-1", isMe ? "text-[#FFC629]" : "text-[#FF5A60]")}>
                      {isMe ? 'You' : msg.username}
                    </div>
                    <div className={cn("px-3 py-2 rounded-xl text-base leading-relaxed max-w-[90%]",
                      isMe ? "bg-[#FFC629]/20 text-white rounded-tr-none" : "bg-[#FF5A60]/10 border border-[#FF5A60]/20 text-slate-200 rounded-tl-none")}>
                      {msg.message}
                    </div>
                  </div>
                );
              })}
              <div ref={chatEndRef} />
            </div>
            <form onSubmit={handleChat} className="shrink-0">
              <div className="flex items-center gap-2">
                <input value={chatInput} onChange={e => setChatInput(e.target.value)} placeholder="Type a message…" maxLength={200}
                  className="flex-1 bg-[#121212] border border-white/10 rounded-lg py-3 px-4 text-base text-white placeholder:text-slate-400 outline-none focus:border-[#FFC629]/60 focus:ring-1 focus:ring-[#FFC629]/20 transition-all min-h-[44px]" />
                <button type="submit" disabled={!chatInput.trim()}
                  className="min-h-[44px] px-4 rounded-lg bg-[#FF5A60] hover:bg-[#FF5A60]/80 disabled:opacity-50 text-white text-sm font-medium transition-all active:scale-95">
                  <Send size={16} />
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Right: Match Progress */}
        <div className="min-w-0 flex flex-col bg-[#0f0f0f] rounded-2xl border border-white/5 overflow-hidden" style={{ padding: '20px' }}>
          <div className="shrink-0 flex items-center gap-2 mb-3">
            <CheckCircle2 size={16} className="text-[#FFC629]" />
            <span className="text-lg font-bold text-white">Match Progress</span>
          </div>
          <div className="flex-1 min-h-0 overflow-y-auto space-y-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-black" style={{ background: '#FFC629', color: '#0a0a0a', clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)' }}>
                    {username[0] || 'U'}
                  </div>
                  <span className="text-base font-bold text-white">{username}</span>
                </div>
                <span className="text-sm text-slate-300">{myCode.length} chars</span>
              </div>
              <div className="h-2 bg-[#1a1a1a] rounded-full overflow-hidden">
                <div className="h-full rounded-full transition-all duration-500 ease-out" style={{ width: `${Math.min(100, (myCode.length / 500) * 100)}%`, background: 'linear-gradient(90deg, #FFC629 0%, #FF8C00 100%)' }} />
              </div>
              <div className="text-sm text-slate-400">Code progress</div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-black" style={{ background: '#FF5A60', color: '#0a0a0a', clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)' }}>
                    {opponent?.username?.[0] || '?'}
                  </div>
                  <span className="text-base font-bold text-white">{opponent?.username ?? 'Waiting...'}</span>
                </div>
                <span className="text-sm text-slate-300">{gameState.opponentCodeLength} chars</span>
              </div>
              <div className="h-2 bg-[#1a1a1a] rounded-full overflow-hidden">
                <div className="h-full rounded-full transition-all duration-500 ease-out" style={{ width: `${Math.min(100, (gameState.opponentCodeLength / 500) * 100)}%`, background: 'linear-gradient(90deg, #FF5A60 0%, #FF3A40 100%)' }} />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-slate-400">Code progress</span>
                {opponentTyping && (
                  <span className="flex items-center gap-1 text-sm text-[#FF5A60]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#FF5A60] animate-pulse" />
                    typing...
                  </span>
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-white/5">
              <div className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-2">Status</div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-base text-slate-300">Match in progress</span>
              </div>
            </div>
          </div>
        </div>
      </main>

      {gameState.errorMessage && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 z-[60] px-6 py-3 bg-red-600 text-white rounded-2xl shadow-2xl flex items-center gap-3">
          <ShieldAlert size={18} />
          <span className="text-sm font-black uppercase tracking-widest">{gameState.errorMessage}</span>
        </div>
      )}

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.05); border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(255,198,41,0.2); }
        @keyframes pulse { 0%, 100% { opacity: 0.3; transform: scale(1); } 50% { opacity: 1; transform: scale(1.2); } }
        .grid-bg {
          background-image: linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px);
          background-size: 50px 50px;
        }
        @media (prefers-reduced-motion: reduce) {
          .animate-pulse, .animate-spin { animation: none !important; }
        }
      `}</style>
    </div>
  );
}
