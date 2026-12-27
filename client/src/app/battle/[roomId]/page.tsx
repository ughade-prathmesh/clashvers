'use client';

import { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { useSocket } from '@/hooks/useSocket';
import { getStoredSession, navigateToLobby } from '@/lib/auth';
import { Trophy, Users, MessageSquare, Send, Clock, Play, Handshake, ChevronLeft, ChevronRight, Terminal, Info, ShieldAlert, CheckCircle2, User } from 'lucide-react';
import clsx from 'clsx';

type ClassValue = string | number | boolean | null | undefined | Object | Array<ClassValue>;

function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

const MonacoEditor = dynamic(() => import('@monaco-editor/react'), {
  ssr: false,
  loading: () => <div className="flex items-center justify-center h-full text-slate-500 text-sm bg-[#050505]">Loading editor…</div>,
});

const LANGUAGES = ['javascript', 'typescript', 'python', 'java', 'cpp'];

const STARTER: Record<string, string> = {
  javascript: `// Write your solution here\nfunction solution(input) {\n  \n}\n`,
  typescript: `// Write your solution here\nfunction solution(input: any): any {\n  \n}\n`,
  python: `# Write your solution here\ndef solution(input):\n    pass\n`,
  java: `// Write your solution here\npublic class Solution {\n    public Object solve(Object input) {\n        return null;\n    }\n}\n`,
  cpp: `// Write your solution here\n#include <bits/stdc++.h>\nusing namespace std;\nvoid solution() {}\n`,
};

function generateDummy(length: number): string {
  if (length === 0) return "// Opponent hasn't started typing yet…";
  const lines: string[] = [];
  let rem = length;
  while (rem > 0) { const len = Math.min(rem, 45 + (rem % 23)); lines.push('█'.repeat(len)); rem -= len; }
  return lines.join('\n');
}

function fmtTime(s: number) {
  const m = String(Math.floor(s / 60)).padStart(2, '0');
  const sec = String(s % 60).padStart(2, '0');
  return `${m}:${sec}`;
}

/** Simple Markdown-like formatter for backticks */
function formatText(text: string) {
  const parts = text.split(/(`[^`]+`)/g);
  return parts.map((part, i) => {
    if (part.startsWith('`') && part.endsWith('`')) {
      return <code key={i} className="bg-white/10 px-1.5 py-0.5 rounded text-white font-mono text-[11px]">{part.slice(1, -1)}</code>;
    }
    return part;
  });
}

export default function BattlePage() {
  const { roomId } = useParams<{ roomId: string }>();
  const router = useRouter();

  const [myCode, setMyCode] = useState('');
  const [myLang, setMyLang] = useState('javascript');
  const [userId, setUserId] = useState('');
  const [username, setUsername] = useState('');
  const [chatInput, setChatInput] = useState('');
  const [playerIdx, setPlayerIdx] = useState<0 | 1 | null>(null);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);

  // Resizing state
  const [leftWidth, setLeftWidth] = useState(28); // percentage
  const [isResizing, setIsResizing] = useState(false);

  // Tabs for mobile/small screens
  const [activeTab, setActiveTab] = useState<'problem' | 'editor' | 'social'>('editor');

  // Confirmation Modals
  const [showDrawConfirm, setShowDrawConfirm] = useState(false);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);

  const lastSendRef = useRef(0);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const { connected, gameState, joinRoom, sendCodeUpdate, requestDraw, confirmDraw, rejectDraw, requestFinish, confirmFinish, rejectFinish, sendChat } = useSocket();

  // Load session
  useEffect(() => {
    const session = getStoredSession();
    if (session) {
      setUserId(session.userId);
      setUsername(session.username);
    } else {
      router.replace('/');
    }
  }, [router]);

  // Join room
  useEffect(() => {
    if (!userId || !username || !connected || !roomId || gameState.status !== 'idle') return;
    joinRoom(roomId, userId, username, myLang);
  }, [userId, username, connected, roomId, gameState.status, joinRoom, myLang]);

  // Starter code
  useEffect(() => {
    if (gameState.status === 'idle' || gameState.status === 'waiting') setMyCode(STARTER[myLang]);
  }, [myLang, gameState.status]);

  // Player index
  useEffect(() => {
    if (gameState.players.length >= 1 && userId) {
      const idx = gameState.players.findIndex(p => p.userId === userId);
      if (idx !== -1) setPlayerIdx(idx as 0 | 1);
    }
  }, [gameState.players, userId]);

  // Timer - stops if there's an error (opponent disconnected)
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

  // Scroll chat
  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [gameState.chatMessages]);

  // Resize handler
  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isResizing) return;
    const newWidth = (e.clientX / window.innerWidth) * 100;
    if (newWidth > 15 && newWidth < 60) {
      setLeftWidth(newWidth);
    }
  }, [isResizing]);

  const handleMouseUp = useCallback(() => {
    setIsResizing(false);
  }, []);

  useEffect(() => {
    if (isResizing) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizing, handleMouseMove, handleMouseUp]);

  // Throttled update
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
    if (gameState.status === 'active') {
      sendCodeUpdate(myCode, myLang);
    }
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

  const dummyText = useMemo(() => generateDummy(gameState.opponentCodeLength), [gameState.opponentCodeLength]);

  const editorOptions = {
    fontSize: 14,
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
  };

  // Timer Colors & Styles
  const isAmber = timeLeft !== null && timeLeft < 300 && timeLeft >= 60;
  const isRed = timeLeft !== null && timeLeft < 60;
  const timerColor = isRed ? '#ef4444' : isAmber ? '#f59e0b' : '#ffffff';

  if (gameState.status === 'idle') return (
    <div className="h-full bg-[#050505] grid-bg flex flex-col items-center justify-center gap-4">
      <div className="w-10 h-10 border-2 border-white/10 border-t-red-500 rounded-full animate-spin" />
      <p className="text-slate-400 text-sm font-medium tracking-widest uppercase">{connected ? 'Entering Arena…' : 'Re-establishing uplink…'}</p>
    </div>
  );

  if (gameState.status === 'waiting') return (
    <div className="h-full bg-[#050505] grid-bg flex flex-col items-center justify-center gap-8">
      <div className="animate-float flex flex-col items-center gap-2">
        <div className="text-6xl font-black tracking-tighter"><span className="text-white">clash</span><span className="text-red-600">verse</span></div>
        <div className="text-[10px] tracking-[0.6em] uppercase text-slate-500 font-bold ml-1">v3.0 Combat Protocol</div>
      </div>
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-2 border-white/5 border-t-red-500 rounded-full animate-spin" />
        <p className="text-slate-400 text-sm font-medium tracking-widest uppercase animate-pulse">Waiting for challenger…</p>
      </div>
      <div className="flex flex-col items-center gap-3">
        <p className="text-slate-600 text-[10px] font-mono bg-white/5 px-3 py-1 rounded-full border border-white/10">{roomId}</p>
        <button
          onClick={() => navigator.clipboard.writeText(window.location.href)}
          className="group flex items-center gap-2 text-xs px-5 py-2 rounded-lg border border-white/10 text-slate-400 hover:text-white hover:bg-white/5 transition-all active:scale-95"
        >
          <Info size={14} className="group-hover:text-red-500 transition-colors" /> Copy Invite Link
        </button>
      </div>
    </div>
  );

  // ── Modals ──
  const ConfirmationModal = ({ title, desc, onConfirm, onCancel, confirmText, isDestructive = false }: any) => (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="w-full max-w-sm bg-[#0f0f0f] border border-white/10 rounded-2xl p-6 shadow-2xl animate-in zoom-in-95 duration-200">
        <div className="flex items-center gap-3 mb-4">
          <div className={cn("p-2 rounded-lg", isDestructive ? "bg-red-500/10 text-red-500" : "bg-amber-500/10 text-amber-500")}>
            <ShieldAlert size={20} />
          </div>
          <h3 className="text-lg font-bold text-white">{title}</h3>
        </div>
        <p className="text-slate-400 text-sm mb-6 leading-relaxed">{desc}</p>
        <div className="flex gap-3 mt-8">
          <button onClick={onCancel} className="flex-1 py-2.5 rounded-xl text-sm font-bold text-slate-400 hover:bg-white/5 transition-colors uppercase tracking-widest">Cancel</button>
          <button onClick={onConfirm} className={cn("flex-1 py-2.5 rounded-xl text-sm font-bold text-white transition-all active:scale-95 uppercase tracking-widest",
            isDestructive ? "bg-red-600 hover:bg-red-500 shadow-[0_0_20px_rgba(239,68,68,0.3)]" : "bg-white/10 hover:bg-white/20")}>
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="h-full bg-[#050505] flex flex-col overflow-hidden text-slate-200">
      {/* ── Modals & Overlays ── */}
      {gameState.aiEvaluating && !isRevealed && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/90 backdrop-blur-md">
          <Terminal size={60} className="text-red-600 animate-pulse mb-6" />
          <p className="text-white font-black text-2xl tracking-[0.2em] uppercase">AI Combat Review</p>
          <div className="flex gap-2 my-4">
            {[0, 1, 2].map(i => <div key={i} className="w-1.5 h-1.5 rounded-full bg-red-600" style={{ animation: `pulse-glow 1s ease-in-out ${i * 0.3}s infinite` }} />)}
          </div>
          <p className="text-slate-500 text-sm font-medium tracking-widest uppercase">Analyzing codebase efficiency & logic</p>
        </div>
      )}

      {isRevealed && (
        <div className="fixed inset-0 z-50 flex flex-col items-center bg-[#050505] overflow-y-auto p-4 md:p-8 animate-in fade-in duration-500">
          {/* Result Banner */}
          <div className="w-full max-w-6xl mb-8 flex flex-col items-center gap-6 text-center">
            <div className={cn(
              "px-12 py-8 rounded-[2rem] border transition-all duration-700 w-full relative overflow-hidden",
              winner === 'draw' ? "border-amber-500/30 bg-amber-500/5" :
              iWon ? "border-emerald-500/30 bg-emerald-500/5" : "border-red-500/30 bg-red-500/5"
            )}>
              <div className="relative z-10">
                <div className={cn(
                  "text-7xl font-black tracking-tighter uppercase mb-2 italic",
                  winner === 'draw' ? "text-amber-500" : iWon ? "text-emerald-500" : "text-red-600"
                )}>
                  {winner === 'draw' ? 'Draw' : iWon ? 'Victory' : 'Defeat'}
                </div>
                <p className="text-slate-400 text-sm uppercase tracking-[0.4em] font-bold">
                  {winner === 'draw' ? 'Combat Protocol Equalized' : iWon ? 'System Superiority Confirmed' : 'Core Containment Breach'}
                </p>
              </div>
            </div>

            <div className="w-full bg-[#0a0a0a] border border-white/5 rounded-2xl p-6 text-left flex gap-5 items-start">
              <div className="bg-red-600/10 p-3 rounded-xl text-red-500 shrink-0"><Terminal size={24} /></div>
              <div>
                <h4 className="text-white font-bold text-sm uppercase tracking-widest mb-2">Technical Verdict</h4>
                <p className="text-slate-400 text-sm leading-relaxed whitespace-pre-wrap">{gameState.revealData?.explanation}</p>
              </div>
            </div>
          </div>

          {/* Code Panels */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full max-w-6xl mb-12">
            {gameState.revealData?.players.map((p) => {
              const evalData = gameState.revealData?.evaluations?.[p.userId];
              const isMe = p.userId === userId;
              const eloDelta = gameState.eloDeltas?.[p.userId];
              const color = isMe ? "emerald" : "red";
              return (
                <div key={p.userId} className={cn("bg-[#0a0a0a] rounded-2xl border flex flex-col overflow-hidden h-[600px]", isMe ? "border-emerald-500/20" : "border-red-500/20")}>
                  <div className="px-5 py-4 border-b border-white/5 flex items-center justify-between bg-black/20">
                    <div className="flex items-center gap-3">
                      <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs uppercase tracking-tighter", isMe ? "bg-emerald-500/10 text-emerald-500" : "bg-red-500/10 text-red-500")}>
                        {p.username[0]}
                      </div>
                      <div>
                        <div className="text-[10px] uppercase font-bold text-slate-500 leading-none mb-1">{isMe ? 'Internal Unit' : 'Target Module'}</div>
                        <div className="text-sm font-bold text-white leading-none">{p.username}</div>
                      </div>
                    </div>
                    {eloDelta !== undefined && (
                      <div className={cn("px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest", eloDelta >= 0 ? "bg-emerald-500/10 text-emerald-500" : "bg-red-500/10 text-red-500")}>
                        {eloDelta >= 0 ? '+' : ''}{eloDelta} ELO
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <MonacoEditor height="100%" language={p.language} value={p.code} theme="vs-dark" options={{ ...editorOptions, readOnly: true }} />
                  </div>
                  {evalData && (
                    <div className="p-6 bg-black/40 border-t border-white/5 h-48 overflow-y-auto custom-scrollbar">
                      <div className="flex items-center gap-2 mb-3 text-[10px] font-black uppercase tracking-widest text-slate-500">
                        <CheckCircle2 size={12} className={cn(isMe ? "text-emerald-500" : "text-red-500")} /> Logic Assessment
                      </div>
                      <p className="text-xs text-slate-300 mb-4 leading-relaxed">{evalData.feedback}</p>
                      <div className="flex items-center gap-2 mb-3 text-[10px] font-black uppercase tracking-widest text-slate-500">
                        <Play size={12} className={cn(isMe ? "text-emerald-500" : "text-red-500")} /> Refactoring Guide
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">{evalData.improvements}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <button onClick={() => router.push('/')} className="px-12 py-4 rounded-2xl bg-white text-black font-black uppercase tracking-[0.2em] transition-all hover:scale-105 active:scale-95 shadow-xl mb-12">
            Return to Hub
          </button>
        </div>
      )}

      {showDrawConfirm && (
        <ConfirmationModal
          title="Offer Draw"
          desc="Request to end the match with no ELO change. This action is irreversible once accepted."
          confirmText="Send Offer"
          onConfirm={() => { requestDraw(); setShowDrawConfirm(false); }}
          onCancel={() => setShowDrawConfirm(false)}
        />
      )}

      {showSubmitConfirm && (
        <ConfirmationModal
          title="Final Submission"
          desc="Submit your current solution for AI evaluation. You cannot make any more changes after this."
          confirmText="Verify & Submit"
          isDestructive={true}
          onConfirm={() => { requestFinish(); setShowSubmitConfirm(false); }}
          onCancel={() => setShowSubmitConfirm(false)}
        />
      )}

      {gameState.drawPending && gameState.drawRequesterName && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in zoom-in-95 duration-200">
          <div className="w-full max-w-sm bg-[#0f0f0f] border border-amber-500/30 rounded-2xl p-8 shadow-[0_0_50px_rgba(245,158,11,0.15)] text-center">
            <Handshake size={48} className="text-amber-500 mx-auto mb-6" />
            <h3 className="text-xl font-black text-white mb-2 uppercase tracking-tighter italic">Draw Requested</h3>
            <p className="text-slate-400 text-sm mb-8">Challenger <span className="text-amber-500 font-bold uppercase">{gameState.drawRequesterName}</span> is offering a ceasefire.</p>
            <div className="flex gap-4">
              <button onClick={rejectDraw} className="flex-1 py-3 rounded-xl text-xs font-bold text-slate-500 border border-white/5 hover:bg-white/5 transition-colors uppercase tracking-widest">Reject</button>
              <button onClick={confirmDraw} className="flex-1 py-3 rounded-xl text-xs font-bold text-white bg-amber-600 hover:bg-amber-500 transition-all active:scale-95 uppercase tracking-widest shadow-[0_0_20px_rgba(245,158,11,0.2)]">Accept</button>
            </div>
          </div>
        </div>
      )}

      {gameState.finishPending && gameState.finishRequesterName && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in zoom-in-95 duration-200">
          <div className="w-full max-w-sm bg-[#0f0f0f] border border-red-600/30 rounded-2xl p-8 shadow-[0_0_50px_rgba(220,38,38,0.15)] text-center">
            <Trophy size={48} className="text-red-600 mx-auto mb-6" />
            <h3 className="text-xl font-black text-white mb-2 uppercase tracking-tighter italic">Early Submission</h3>
            <p className="text-slate-400 text-sm mb-8">Challenger <span className="text-red-600 font-bold uppercase">{gameState.finishRequesterName}</span> has completed their task and requests immediate review.</p>
            <div className="flex gap-4">
              <button onClick={rejectFinish} className="flex-1 py-3 rounded-xl text-xs font-bold text-slate-500 border border-white/5 hover:bg-white/5 transition-colors uppercase tracking-widest">Deny</button>
              <button onClick={confirmFinish} className="flex-1 py-3 rounded-xl text-xs font-bold text-white bg-red-600 hover:bg-red-500 transition-all active:scale-95 uppercase tracking-widest shadow-[0_0_20px_rgba(220,38,38,0.2)]">Submit All</button>
            </div>
          </div>
        </div>
      )}

      {/* ── Top Bar ── */}
      <header className="h-14 shrink-0 flex items-center justify-between px-6 bg-[#0a0a0a] border-b border-white/5 z-20">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-1.5 cursor-pointer" onClick={() => router.push('/')}>
            <span className="text-xl font-black tracking-tighter italic"><span className="text-white">clash</span><span className="text-red-600">verse</span></span>
          </div>
          <div className="h-4 w-px bg-white/10 hidden md:block" />
          <div className="hidden lg:flex flex-col">
            <span className="text-[10px] font-black uppercase text-slate-500 leading-none mb-1 tracking-widest">Active Combat Problem</span>
            <span className="text-sm font-bold text-white leading-none truncate max-w-[200px]">{gameState.problem?.title ?? '...'}</span>
          </div>
        </div>

        <div className="flex items-center gap-10">
          {gameState.status === 'active' && timeLeft !== null && (
            <div className="flex flex-col items-center">
              <div className="flex items-center gap-2 mb-0.5">
                <Clock size={14} style={{ color: timerColor }} className={cn(isRed && "animate-pulse")} />
                <span className="text-xl font-black font-mono tracking-tighter tabular-nums" style={{ color: timerColor }}>
                  {fmtTime(timeLeft)}
                </span>
              </div>
              <div className="h-[2px] w-24 bg-white/5 rounded-full overflow-hidden">
                <div className={cn("h-full transition-all duration-1000", isRed ? "bg-red-500" : isAmber ? "bg-amber-500" : "bg-white/20")}
                  style={{ width: `${(timeLeft / (gameState.matchDuration / 1000)) * 100}%` }} />
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3">
          {gameState.status === 'active' && !gameState.errorMessage && (
            <>
              <button
                onClick={() => setShowDrawConfirm(true)}
                disabled={!!gameState.drawPending || gameState.drawAttempts >= 3}
                className="group p-2 md:px-4 md:py-2 rounded-xl border border-white/5 bg-white/5 text-slate-400 hover:text-white hover:bg-white/10 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <Handshake size={18} className="md:mr-2 inline group-hover:scale-110 transition-transform" />
                <span className="hidden md:inline text-[10px] font-black uppercase tracking-widest">Offer Draw</span>
              </button>
              <button
                onClick={() => setShowSubmitConfirm(true)}
                className="p-2 md:px-6 md:py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white transition-all active:scale-95 shadow-[0_0_20px_rgba(220,38,38,0.2)]"
              >
                <Play size={18} className="md:mr-2 inline" />
                <span className="hidden md:inline text-[10px] font-black uppercase tracking-widest">Final Submit</span>
              </button>
            </>
          )}
          {!connected && <div className="px-3 py-1 rounded-full bg-red-500/10 text-red-500 text-[10px] font-black uppercase tracking-widest">Link Severed</div>}
        </div>
      </header>
      {/* Forfeit Result Banner */}
      {gameState.errorMessage && gameState.status === 'revealed' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md">
          <div className="bg-[#0f0f0f] border border-red-500/30 rounded-2xl p-8 text-center w-full max-w-md">
            <Trophy size={48} className="text-red-600 mx-auto mb-4" />
            <h3 className="text-xl font-black text-white mb-2 uppercase">Victory!</h3>
            <p className="text-slate-400 text-sm mb-6">{gameState.errorMessage}</p>
            <button
              onClick={() => router.push('/')}
              className="px-8 py-3 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold uppercase tracking-widest transition-all active:scale-95"
            >
              Return to Hub
            </button>
          </div>
        </div>
      )}


      {/* ── Player strip ── */}
      <div className="h-10 shrink-0 bg-[#0f0f0f] border-b border-white/5 flex items-center justify-between px-6 z-10">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 pr-4 border-r border-white/5">
            <div className="w-5 h-5 rounded bg-emerald-500/20 text-emerald-500 flex items-center justify-center text-[10px] font-black uppercase">
              {username[0] || 'U'}
            </div>
            <span className="text-xs font-black text-white uppercase tracking-tighter italic">{username}</span>
            <span className="text-[10px] text-slate-500 font-bold">{me?.elo ?? '1000'} ELO</span>
          </div>
          <div className="flex items-center gap-1.5 pl-1">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]" />
            <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest italic">Local Module Active</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 pr-4 border-r border-white/5">
            <span className={cn("text-[10px] font-black uppercase tracking-widest italic", opponent ? "text-red-500" : "text-slate-600")}>
              {opponent ? 'Infiltrator Online' : 'Waiting for connection...'}
            </span>
            <div className={cn("w-1.5 h-1.5 rounded-full", opponent ? "bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)]" : "bg-slate-700")} />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-slate-500 font-bold">{opponent?.elo ?? '????'} ELO</span>
            <span className="text-xs font-black text-white uppercase tracking-tighter italic">{opponent?.username ?? 'REDACTED'}</span>
            <div className="w-5 h-5 rounded bg-red-500/20 text-red-500 flex items-center justify-center text-[10px] font-black uppercase">
              {opponent?.username[0] || '?'}
            </div>
          </div>
        </div>
      </div>

      {/* ── Main Content Area ── */}
      <main className="flex-1 flex min-h-0 relative">
        {/* Mobile Tabs */}
        <div className="lg:hidden absolute bottom-0 left-0 right-0 h-12 bg-[#0a0a0a] border-t border-white/10 flex z-30">
          {(['problem', 'editor', 'social'] as const).map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} className={cn("flex-1 flex flex-col items-center justify-center gap-1 text-[9px] font-black uppercase tracking-widest", activeTab === tab ? "text-red-500" : "text-slate-500")}>
              {tab === 'problem' ? <Info size={16} /> : tab === 'editor' ? <Terminal size={16} /> : <MessageSquare size={16} />}
              {tab}
            </button>
          ))}
        </div>

        {/* Left Column: Problem (Collapsible on Mobile) */}
        <section
          style={{ width: `${leftWidth}%` }}
          className={cn(
            "flex-col bg-[#050505] border-r border-white/5 overflow-hidden transition-all lg:flex",
            activeTab === 'problem' ? "flex absolute inset-0 z-20 w-full" : "hidden"
          )}
        >
          <div className="h-10 shrink-0 flex items-center px-5 border-b border-white/5 bg-[#0a0a0a]/50">
            <Info size={14} className="text-slate-500 mr-2" />
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 italic">Core Mission Parameters</span>
            <div className={cn("ml-auto px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest",
              "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20")}>Level 1: Basic</div>
          </div>
          <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
            <div>
              <h2 className="text-lg font-black text-white uppercase tracking-tighter italic mb-3">{gameState.problem?.title}</h2>
              <div className="text-slate-400 text-sm leading-relaxed space-y-4">
                {gameState.problem ? formatText(gameState.problem.description) : 'Scanning for mission data...'}
              </div>
            </div>

            {gameState.problem?.examples && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-500 italic">
                  <CheckCircle2 size={12} className="text-red-600" /> Operational Scenarios
                </div>
                <div className="bg-[#0a0a0a] rounded-xl border border-white/5 p-4 font-mono text-[11px] text-slate-300 leading-relaxed whitespace-pre-wrap shadow-inner overflow-x-auto">
                  {gameState.problem.examples}
                </div>
              </div>
            )}

            <div className="bg-red-900/5 rounded-xl border border-red-500/10 p-4">
              <div className="flex items-center gap-2 mb-2 text-[10px] font-black uppercase tracking-widest text-red-500/60 italic">
                <ShieldAlert size={12} /> Combat Warning
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed italic">System will evaluate time complexity. Excessive resource usage may result in combat failure.</p>
            </div>
          </div>
        </section>

        {/* Resizer Handle */}
        <div
          onMouseDown={() => setIsResizing(true)}
          className="hidden lg:block w-[1px] bg-white/5 hover:bg-red-600/50 cursor-col-resize transition-colors relative z-20"
        >
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-12 flex flex-col items-center justify-center gap-1">
            {[0,1,2].map(i => <div key={i} className="w-[1px] h-1 bg-white/20 rounded-full" />)}
          </div>
        </div>

        {/* Center: Editor */}
        <section
          className={cn(
            "flex-1 flex flex-col bg-[#050505] min-w-0 transition-all",
            activeTab === 'editor' ? "flex" : "hidden lg:flex"
          )}
        >
          <div className="h-10 shrink-0 flex items-center px-4 bg-[#0a0a0a]/50 border-b border-white/5">
            <div className="flex items-center gap-2">
              <Terminal size={14} className="text-red-600" />
              <span className="text-[10px] font-black uppercase tracking-widest text-white italic">Execution Console</span>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <span className="text-[9px] font-bold text-slate-600 uppercase tracking-widest hidden sm:inline">Engine:</span>
              <select
                value={myLang}
                onChange={e => setMyLang(e.target.value)}
                className="bg-[#121212] border border-white/5 rounded-lg text-[10px] font-black uppercase tracking-widest text-red-500 px-3 py-1 outline-none hover:border-red-500/30 transition-colors"
              >
                {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
          </div>
          <div className="flex-1 min-h-0 relative">
             <MonacoEditor height="100%" language={myLang} value={myCode} theme="vs-dark" onChange={handleCodeChange} options={editorOptions} />
          </div>
          {gameState.isRateLimited && (
            <div className="h-6 flex items-center justify-center gap-2 bg-amber-500/10 text-amber-500 text-[9px] font-black uppercase tracking-[0.2em] border-t border-amber-500/20 animate-pulse">
               Uplink Bandwidth Exceeded — Throttling active
            </div>
          )}
        </section>

        {/* Right Column: Activity & Social */}
        <section
          className={cn(
            "w-[26%] min-w-[340px] flex-col bg-[#050505] border-l border-white/5 lg:flex",
            activeTab === 'social' ? "flex absolute inset-0 z-20 w-full" : "hidden"
          )}
        >
          {/* Opponent Progress */}
          <div className="h-[180px] shrink-0 flex flex-col min-h-0">
            <div className="h-10 shrink-0 flex items-center px-4 border-b border-white/5 bg-[#0a0a0a]/50">
              <Users size={14} className="text-slate-500 mr-2" />
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 italic">Target Recon</span>
              <span className="ml-auto flex items-center gap-1.5">
                <span className="text-[9px] font-bold text-slate-600 uppercase tracking-widest">Load:</span>
                <span className="text-[10px] font-black text-red-500 tabular-nums">{gameState.opponentCodeLength}</span>
              </span>
            </div>
            <div className="flex-1 relative overflow-hidden bg-black/40">
              <pre className="absolute inset-0 p-4 text-[10px] font-mono leading-relaxed text-red-900/30 overflow-hidden select-none pointer-events-none">
                {dummyText}
              </pre>
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-black/40 backdrop-blur-[2px]">
                <ShieldAlert size={32} className="text-red-900/50" />
                <div className="text-center">
                  <p className="text-[10px] font-black text-red-500 uppercase tracking-[0.3em] mb-1 italic italic">Visual Uplink Scrambled</p>
                  <p className="text-[9px] text-slate-600 uppercase font-bold tracking-widest italic italic">Encrypted by Combat Protocol</p>
                </div>
              </div>
            </div>
          </div>

          {/* Social Chat */}
          <div className="flex-1 border-t border-white/5 flex flex-col min-h-0 bg-[#070707] p-4">
            <div className="h-12 shrink-0 flex items-center px-4 border-b border-white/5 bg-[#0a0a0a]/50">
              <MessageSquare size={14} className="text-red-600 mr-2" />
              <div className="flex flex-col">
                <span className="text-sm font-bold text-white">Chat</span>
                <span className="text-[10px] text-slate-500">{opponent?.username ?? 'Opponent'} · Online</span>
              </div>
              <div className="ml-auto w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            </div>

            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 custom-scrollbar">
              {gameState.chatMessages.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full text-center text-slate-500">
                  <MessageSquare size={32} className="mb-2 opacity-50" />
                  <p className="text-sm">Say hi to your opponent</p>
                </div>
              )}
              {gameState.chatMessages.map((msg, i) => {
                const isMe = msg.userId === userId;
                return (
                  <div key={i} className={cn("flex flex-col max-w-[85%]", isMe ? "self-end items-end" : "self-start items-start")}>
                    <div className="flex items-center gap-1.5 mb-1 px-1">
                      <span className={cn("text-[9px] font-black uppercase tracking-widest", isMe ? "text-emerald-500" : "text-red-500")}>
                        {isMe ? 'You' : msg.username}
                      </span>
                    </div>
                    <div className={cn(
                      "px-3 py-2 rounded-2xl text-sm leading-relaxed shadow-lg max-w-[70%]",
                      isMe ? "bg-emerald-600/30 text-white rounded-tr-none" : "bg-red-900/40 border border-red-700/30 text-slate-200 rounded-tl-none"
                    )}>
                      {msg.message}
                    </div>
                  </div>
                );
              })}
              <div ref={chatEndRef} />
            </div>

            <form onSubmit={handleChat} className="p-4 bg-[#0a0a0a] border-t border-white/5">
              <div className="flex items-center gap-2">
                <input
                  value={chatInput}
                  onChange={e => setChatInput(e.target.value)}
                  placeholder="Type a message…"
                  maxLength={200}
                  className="flex-1 bg-[#121212] border border-white/10 rounded-xl py-3 px-4 text-sm text-white placeholder:text-slate-500 outline-none focus:border-red-500/60 focus:ring-1 focus:ring-red-500/20 transition-all min-h-[44px]"
                />
                <button
                  type="submit"
                  disabled={!chatInput.trim()}
                  className="px-3 py-2 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white font-medium text-sm transition-all active:scale-95 flex items-center gap-1 min-h-[44px]"
                >
                  <Send size={14} />
                  <span>Send</span>
                </button>
              </div>
            </form>
          </div>
        </section>
      </main>

      {/* Global Error Banner */}
      {gameState.errorMessage && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 z-[60] px-6 py-3 bg-red-600 text-white rounded-2xl shadow-2xl flex items-center gap-3 animate-in slide-in-from-top-10 duration-300">
          <ShieldAlert size={18} className="animate-bounce" />
          <span className="text-[10px] font-black uppercase tracking-widest">{gameState.errorMessage}</span>
          <button onClick={() => useSocket().resetGame()} className="hover:rotate-90 transition-transform"><ChevronRight size={16} /></button>
        </div>
      )}

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.05); border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(255,0,0,0.2); }

        @keyframes pulse-glow {
          0%, 100% { opacity: 0.3; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.2); }
        }

        .grid-bg {
          background-image:
            linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px);
          background-size: 50px 50px;
        }
      `}</style>
    </div>
  );
}
