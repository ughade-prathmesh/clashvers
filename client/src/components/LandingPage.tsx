'use client';

import { useEffect, useRef, useState } from 'react';

export default function LandingPage({ onEnter }: { onEnter: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mountedRef = useRef(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [activeDialog, setActiveDialog] = useState<string | null>(null);

  useEffect(() => {
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mql.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mql.addEventListener('change', handler);
    return () => mql.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const g = canvas.getContext('2d', { willReadFrequently: true });
    if (!g) return;

    const RED = '#ff1f38';
    const GOLD = '#ffc400';
    let w = 0, h = 0, t = 0, mx = -999, my = -999;
    let P: any[] = [];
    let T: any[][] = [];
    let frameId = 0;
    let prev = 0;
    let turn = 0;
    const R = Math.random;

    function sample(draw: (ctx: CanvasRenderingContext2D) => void) {
      const o = document.createElement('canvas');
      o.width = o.height = 600;
      const x = o.getContext('2d', { willReadFrequently: true })!;
      draw(x);
      const d = x.getImageData(0, 0, 600, 600).data;
      const pts: any[] = [];
      for (let j = 0; j < 600; j += 4)
        for (let i = 0; i < 600; i += 4) {
          const k = (j * 600 + i) * 4;
          if (d[k + 3] > 128) pts.push([i / 600 - 0.5, j / 600 - 0.5, d[k + 1] > 100 ? GOLD : RED]);
        }
      return pts.sort(() => R() - 0.5);
    }

    const word = (x: CanvasRenderingContext2D, txt: string, size: number) => {
      x.font = '800 ' + size + 'px Unbounded, sans-serif';
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      const gr = x.createLinearGradient(100, 0, 500, 0);
      gr.addColorStop(0.5, RED);
      gr.addColorStop(0.5, GOLD);
      x.fillStyle = gr;
      x.fillText(txt, 300, 300);
    };

    const poly = (x: CanvasRenderingContext2D, d: string, col: string) => {
      x.fillStyle = col;
      x.fill(new Path2D(d));
    };

    const shapes = [
      (x: CanvasRenderingContext2D) => {
        x.scale(1.45, 1.45); x.translate(-123, -88);
        poly(x, 'M172 150L372 217L420 312L268 243Z', RED);
        poly(x, 'M142 218L270 250L383 298L268 280Z', GOLD);
        poly(x, 'M150 442L268 308H412Z', RED);
        poly(x, 'M400 243L490 298L515 345L508 358L478 335L343 360L420 312Z', GOLD);
      },
      (x: CanvasRenderingContext2D) => word(x, 'VS', 250),
      (x: CanvasRenderingContext2D) => {
        poly(x, 'M210 60L250 110L300 40L350 110L390 60L375 150H225Z', GOLD);
        poly(x, 'M180 180H420C420 320 370 380 320 390V450H390V500H210V450H280V390C230 380 180 320 180 180Z', GOLD);
        x.strokeStyle = RED; x.lineWidth = 26;
        x.stroke(new Path2D('M180 210H110C110 290 150 320 215 320M420 210H490C490 290 450 320 385 320'));
      },
      (x: CanvasRenderingContext2D) => word(x, '</>', 170),
      (x: CanvasRenderingContext2D) => word(x, '1v1', 220),
      (x: CanvasRenderingContext2D) => {
        [[110, 380, RED], [250, 300, GOLD], [390, 210, RED]].forEach(([a, y, col]) => {
          x.fillStyle = col as string;
          x.fillRect(a as number, y as number, 100, 500 - (y as number));
        });
        poly(x, 'M100 270L400 100L375 70L500 60L470 180L445 140L135 320Z', GOLD);
      },
      (x: CanvasRenderingContext2D) => {
        x.lineWidth = 34;
        x.lineCap = 'round';
        x.strokeStyle = RED;
        x.stroke(new Path2D('M110 110L450 450M360 450L450 360'));
        x.strokeStyle = GOLD;
        x.stroke(new Path2D('M490 110L150 450M150 360L240 450'));
      },
    ];

    function size() {
      const d = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas!.width = w * d;
      canvas!.height = h * d;
      g!.setTransform(d, 0, 0, d, 0, 0);
    }

    function frame() {
      if (!mountedRef.current) return;
      t += 0.02;
      g!.globalCompositeOperation = 'source-over';
      g!.fillStyle = reducedMotion ? '#050303' : 'rgba(5,3,3,0.3)';
      g!.fillRect(0, 0, w, h);
      g!.globalCompositeOperation = 'lighter';

      const end = document.getElementById('end');
      const bBlocks = [...document.querySelectorAll('.b')].filter(b => b.getBoundingClientRect().top < window.innerHeight * 0.5);
      const k = end && end.getBoundingClientRect().top < window.innerHeight * 0.5 ? 3 : (bBlocks.length ? [0, 4, 5, 6][bBlocks.length - 1] : Math.max(0, Math.min(2, Math.round(window.scrollY / window.innerHeight))));

      if (k !== prev) {
        prev = k;
        const m = turn++ % 3;
        if (!reducedMotion) {
          P.forEach(p => {
            const dx = p.x - (w >= 760 ? w * 0.68 : w / 2);
            const dy = p.y - (w >= 760 ? h / 2 : h * 0.32);
            const d = Math.hypot(dx, dy) || 1;
            if (m === 0) {
              p.u += -dy / d * 16;
              p.v += dx / d * 16;
            } else if (m === 1) {
              const f = 8 + R() * 18;
              p.u += dx / d * f;
              p.v += dy / d * f;
            } else {
              p.v += Math.sin(p.x * 0.03) * 24;
            }
          });
        }
      }

      const S = T[k];
      if (!S) {
        frameId = requestAnimationFrame(frame);
        return;
      }

      const wide = w >= 760;
      const cx = wide ? w * 0.68 : w / 2;
      const cy = wide ? h / 2 : h * 0.32;
      const s = wide ? Math.min(w * 0.62, h * 0.9) : Math.min(w * 1.05, h * 0.6);

      P.forEach((p, i) => {
        const q = S[i % S.length];
        const tx = cx + q[0] * s;
        const ty = cy + q[1] * s;
        if (reducedMotion) {
          p.x = tx; p.y = ty;
        } else {
          p.u += (tx - p.x) * 0.012 + Math.sin(t + i) * 0.12;
          p.v += (ty - p.y) * 0.012 + Math.cos(t + i * 1.3) * 0.12;
          const dx = p.x - mx, dy = p.y - my;
          const d = Math.hypot(dx, dy) || 1;
          if (d < 90) {
            p.u += dx / d * (90 - d) * 0.07;
            p.v += dy / d * (90 - d) * 0.07;
          }
          p.u *= 0.86; p.v *= 0.86;
          p.x += p.u; p.y += p.v;
        }
        g!.fillStyle = q[2];
        g!.fillRect(p.x, p.y, p.z, p.z);
      });

      frameId = requestAnimationFrame(frame);
    }

    function start() {
      size();
      T = shapes.map(sample);
      P = Array.from({ length: w < 760 ? 1300 : 2600 }, () => ({
        x: R() * w,
        y: R() * h,
        u: 0,
        v: 0,
        z: 0.6 + R() * 1.8
      }));
      frame();
    }

    const onResize = () => size();
    const onPointerMove = (e: PointerEvent) => { mx = e.clientX; my = e.clientY; };
    const onPointerLeave = () => { mx = my = -999; };
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest('footer')) return;
      if (!P) return;
      P.forEach((p) => {
        const dx = p.x - e.clientX, dy = p.y - e.clientY;
        const d = Math.hypot(dx, dy) || 1;
        const f = 600 / (d + 20) + R() * 6;
        p.u += dx / d * f;
        p.v += dy / d * f;
      });
    };

    window.addEventListener('resize', onResize);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('pointerdown', onPointerDown);

    const fontPromise = document.fonts.load('800 100px Unbounded');
    const timeout = new Promise((r) => setTimeout(r, 1500));
    Promise.race([fontPromise, timeout]).then(start, start);

    return () => {
      mountedRef.current = false;
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [reducedMotion]);

  // Second effect: observers, interactions, demo sections
  useEffect(() => {
    const still = reducedMotion;
    const observers: IntersectionObserver[] = [];

    // Intersection observer for .b/.x reveal
    const io1 = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.target.classList.toggle('in', e.isIntersecting)),
      { threshold: 0.15 }
    );
    document.querySelectorAll('.b, .x').forEach((el) => io1.observe(el));
    observers.push(io1);

    // Scroll progress bar
    const progHandler = () => {
      const h = document.documentElement;
      const prog = document.getElementById('prog');
      if (prog) prog.style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100 + '%';
    };
    window.addEventListener('scroll', progHandler, { passive: true });
    progHandler();

    // Cursor glow + click slashes
    let pointerMoveHandler: ((e: PointerEvent) => void) | null = null;
    let pointerDownHandler: ((e: PointerEvent) => void) | null = null;
    if (!still) {
      pointerMoveHandler = (e: PointerEvent) => {
        const cur = document.getElementById('cur');
        if (cur) cur.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
      };
      pointerDownHandler = (e: PointerEvent) => {
        const slash = document.createElement('div');
        slash.className = 'slash';
        slash.style.cssText = `left:${e.clientX}px;top:${e.clientY}px;rotate:${Math.random() * 180}deg`;
        document.body.appendChild(slash);
        setTimeout(() => slash.remove(), 350);
      };
      window.addEventListener('pointermove', pointerMoveHandler);
      window.addEventListener('pointerdown', pointerDownHandler);
    }

    // Coding duel + self-drawing chart (handled in JSX)

    // Letter-by-letter headings
    if (!still) {
      document.querySelectorAll('h3, section:not(:first-of-type) h2').forEach((h) => {
        h.setAttribute('aria-label', h.textContent || '');
        let n = 0;
        const walk = (el: Node) => {
          [...el.childNodes].forEach((c) => {
            if (c.nodeType === 3) {
              const f = document.createDocumentFragment();
              (c.textContent || '').split(/(\s+)/).forEach((w) => {
                if (!w.trim()) { f.append(w); return; }
                const box = document.createElement('span');
                box.style.whiteSpace = 'nowrap';
                [...w].forEach((l) => {
                  const s = document.createElement('span');
                  s.className = 'ch';
                  s.textContent = l;
                  s.style.transitionDelay = n++ * 25 + 'ms';
                  box.append(s);
                });
                f.append(box);
              });
              c.replaceWith(f);
            } else if ((c as Element).tagName !== 'EM') {
              walk(c);
            }
          });
        };
        walk(h);
        h.querySelectorAll('em').forEach((e) => e.classList.add('ch'));
      });
    }

    // Intersection observers for lit (headings) and wipe (sections)
    const io2 = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.target.classList.toggle('lit', e.isIntersecting)),
      { threshold: 0.2 }
    );
    document.querySelectorAll('h2, h3, footer').forEach((el) => io2.observe(el));
    observers.push(io2);

    const wipe = document.getElementById('wipe');
    let wo: IntersectionObserver | null = null;
    if (wipe && !still) {
      wo = new IntersectionObserver(
        (entries) => entries.forEach((e) => {
          if (e.isIntersecting) {
            wipe.classList.remove('go');
            void wipe.offsetWidth;
            wipe.classList.add('go');
          }
        }),
        { threshold: 0.5 }
      );
      document.querySelectorAll('section').forEach((el) => wo!.observe(el));
      observers.push(wo);
    }

    // Coding duel animation
    const code = 'function twoSum(nums, target) {\n  const seen = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const j = seen.get(target - nums[i]);\n    if (j !== undefined) return [j, i];\n    seen.set(nums[i], i);\n  }\n}';
    const E = [...document.querySelectorAll('.duo article')] as HTMLElement[];
    let n = [0, 0];
    let hold = 0;
    const duelInterval = setInterval(() => {
      if (hold) { if (--hold) return; n = [0, 0]; return; }
      E.forEach((e, i) => {
        n[i] = Math.min(code.length, n[i] + 1 + Math.floor(Math.random() * 4));
        const pre = e.querySelector('pre');
        const bar = e.querySelector('i');
        const span = e.querySelector('span');
        if (pre) pre.textContent = code.slice(0, n[i]);
        if (bar) (bar as HTMLElement).style.width = (n[i] / code.length) * 100 + '%';
        if (span) span.textContent = '';
      });
      const w = n.findIndex((v) => v >= code.length);
      if (w > -1) {
        const span = E[w].querySelector('span');
        if (span) span.textContent = '🏆 Winner';
        hold = 40;
      }
    }, 80);

    // Scroll-based background glow
    const paint = () => {
      const tint = document.getElementById('tint');
      if (!tint) return;
      const p = window.scrollY / (document.documentElement.scrollHeight - window.innerHeight) || 0;
      tint.style.background = `radial-gradient(circle at ${20 + p * 60}% ${30 + p * 40}%, rgba(255,${Math.round(31 + p * 165)},${Math.round(56 * (1 - p))},.16), transparent 60%)`;
    };
    window.addEventListener('scroll', paint, { passive: true });
    paint();

    return () => {
      observers.forEach((o) => o.disconnect());
      clearInterval(duelInterval);
      window.removeEventListener('scroll', progHandler);
      window.removeEventListener('scroll', paint);
      if (pointerMoveHandler) window.removeEventListener('pointermove', pointerMoveHandler);
      if (pointerDownHandler) window.removeEventListener('pointerdown', pointerDownHandler);
    };
  }, [reducedMotion]);

  return (
    <div className="landing-page" style={{ background: '#050303', color: '#fff', fontFamily: 'Unbounded, system-ui, sans-serif', minHeight: '100vh', position: 'relative' }}>
      {/* Boot screen */}
      <div id="boot" aria-hidden="true" style={{ position: 'fixed', inset: 0, zIndex: 30, display: 'grid', placeContent: 'center', background: '#050303', color: '#ffc400', pointerEvents: 'none', animation: 'off .6s 1.3s forwards' }}>&gt; ENTERING THE ARENA…</div>
      {/* Progress bar */}
      <div id="prog" style={{ position: 'fixed', left: 0, top: 0, height: 3, width: 0, zIndex: 20, background: 'linear-gradient(90deg, #ff1f38, #ffc400)' }} />
      {/* Cursor glow */}
      <div id="cur" aria-hidden="true" style={{ position: 'fixed', left: 0, top: 0, width: 320, height: 320, margin: -160, borderRadius: '50%', background: 'radial-gradient(#ffc40022, transparent 65%)', pointerEvents: 'none', transform: 'translate(-999px, -999px)' }} />
      {/* Light sweep */}
      <div id="wipe" aria-hidden="true" style={{ position: 'fixed', top: 0, bottom: 0, left: '-60vw', width: '40vw', zIndex: 15, pointerEvents: 'none', opacity: 0, background: 'linear-gradient(90deg, transparent, #ff1f3855, #ffc40066, transparent)', transform: 'skewX(-18deg)' }} />
      {/* Background glow */}
      <div id="tint" aria-hidden="true" style={{ position: 'fixed', inset: 0, zIndex: -2, pointerEvents: 'none' }} />
      <canvas ref={canvasRef} aria-hidden="true" style={{ position: 'fixed', inset: 0, width: '100%', height: '100%', zIndex: 0, pointerEvents: 'none', mixBlendMode: 'screen' }} />

      <div style={{ position: 'relative', zIndex: 1 }}>
        <section style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-start', padding: '24px 7vw' }}>
          <h1 className="wm" style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: 'clamp(52px, 8.4vw, 150px)', letterSpacing: '-0.04em', lineHeight: 0.95, margin: 0 }}>
            clash<span style={{ color: '#ff0505', textShadow: '0 0 40px #ff050588' }}>verse</span>
          </h1>
          <div className="tag" style={{ fontWeight: 800, fontSize: 'clamp(10px, 1.1vw, 18px)', letterSpacing: '0.45em', color: '#a8807f', margin: '14px 0 28px' }}>
            1V1 REAL-TIME CODING PVP
          </div>
          <p style={{ color: '#c9c2bd', maxWidth: '34ch', margin: 0 }}>Scroll to enter the arena. Move through the sparks. Tap to blow them apart.</p>
        </section>

        <section style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-start', padding: '24px 7vw' }}>
          <h2 style={{ fontSize: 'clamp(34px, 6vw, 86px)', lineHeight: 1.08, margin: '0 0 18px', fontWeight: 800 }}>
            One on<em style={{ display: 'block', fontStyle: 'normal', background: 'linear-gradient(90deg, #ff1f38, #ffc400, #ff1f38)', backgroundSize: '200%', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', animation: 'flow 3s linear infinite' }}>one.</em>
          </h2>
          <p style={{ color: '#c9c2bd', maxWidth: '34ch', margin: 0 }}>Two coders. The same problem. The same clock.</p>
        </section>

        <section style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-start', padding: '24px 7vw' }}>
          <h2 style={{ fontSize: 'clamp(34px, 6vw, 86px)', lineHeight: 1.08, margin: '0 0 18px', fontWeight: 800 }}>
            Take the<em style={{ display: 'block', fontStyle: 'normal', background: 'linear-gradient(90deg, #ff1f38, #ffc400, #ff1f38)', backgroundSize: '200%', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', animation: 'flow 3s linear infinite' }}>crown.</em>
          </h2>
          <p style={{ color: '#c9c2bd', maxWidth: '34ch', margin: 0 }}>Win matches and climb the ranks.</p>
        </section>

        <div id="info" style={{ padding: '40px 7vw', textShadow: '0 0 6px #000, 0 0 14px #000' }}>
          <div className="b" style={{ maxWidth: '1000px', margin: '0 auto', padding: '56px 0' }}>
            <h3 style={{ fontSize: 'clamp(24px, 3.5vw, 40px)', color: '#ffc400', margin: '0 0 20px' }}>What is ClashVerse?</h3>
            <p style={{ color: '#c9c2bd', maxWidth: '70ch', margin: '0 0 10px' }}>A real-time 1v1 coding arena. You and another programmer get a problem and race to solve it.</p>
          </div>
          <div className="b" style={{ maxWidth: '1000px', margin: '0 auto', padding: '56px 0' }}>
            <h3 style={{ fontSize: 'clamp(24px, 3.5vw, 40px)', color: '#ffc400', margin: '0 0 20px' }}>Features</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
              {['1v1 battles — Press Find match and face a live opponent.', 'ELO rating — A rating that moves with your results, plus your wins and losses.', 'Leaderboard — See where you stand against other players.', 'Community hub — A place for ClashVerse players to connect.', 'Career — Follow your own progress.', 'AI assistance — Coming soon — Help for when you’re stuck.'].map((f, i) => {
                const [title, desc] = f.split(' — ');
                return (
                  <article key={i} style={{ border: '1px solid #3a2a10', borderRadius: 16, padding: 22, background: '#0d080855', transition: '0.3s' }}>
                    <h4 style={{ margin: '0 0 8px', fontSize: 17 }}>{title}</h4>
                    <p style={{ fontSize: 14, color: '#c9c2bd', margin: 0 }}>{desc}</p>
                  </article>
                );
              })}
            </div>
          </div>
          <div className="b" style={{ maxWidth: '1000px', margin: '0 auto', padding: '56px 0' }}>
            <h3 style={{ fontSize: 'clamp(24px, 3.5vw, 40px)', color: '#ffc400', margin: '0 0 20px' }}>Why play?</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
              {['Think faster — A running clock trains you to solve under pressure.', 'Stay motivated — A real rival makes practice harder to quit.', 'See your growth — Your rating shows how you’re doing over time.'].map((f, i) => {
                const [title, desc] = f.split(' — ');
                return (
                  <article key={i} style={{ border: '1px solid #3a2a10', borderRadius: 16, padding: 22, background: '#0d080855', transition: '0.3s' }}>
                    <h4 style={{ margin: '0 0 8px', fontSize: 17 }}>{title}</h4>
                    <p style={{ fontSize: 14, color: '#c9c2bd', margin: 0 }}>{desc}</p>
                  </article>
                );
              })}
            </div>
          </div>
          {/* Moving slogan strip */}
          <div className="tick" aria-hidden="true" style={{ overflow: 'hidden', whiteSpace: 'nowrap', background: '#ffc400', color: '#000', fontWeight: 800, padding: '12px 0', transform: 'rotate(-1.5deg)', textShadow: 'none' }}>
            <div style={{ display: 'inline-block', animation: 'run 18s linear infinite' }}>
              ⚔ CODE • COMPETE • CONQUER • 1v1 BATTLES • ⚔ CODE • COMPETE • CONQUER • 1v1 BATTLES • ⚔ CODE • COMPETE • CONQUER • 1v1 BATTLES • ⚔ CODE • COMPETE • CONQUER • 1v1 BATTLES • ⚔ CODE • COMPETE • CONQUER • 1v1 BATTLES • ⚔ CODE • COMPETE • CONQUER • 1v1 BATTLES • ⚔ CODE • COMPETE • CONQUER • 1v1 BATTLES • ⚔ CODE • COMPETE • CONQUER • 1v1 BATTLES •
            </div>
          </div>

          <div className="b" style={{ maxWidth: '1000px', margin: '0 auto', padding: '56px 0' }}>
            <h3 style={{ fontSize: 'clamp(24px, 3.5vw, 40px)', color: '#ffc400', margin: '0 0 20px' }}>How it works</h3>
            <ol style={{ color: '#c9c2bd', fontSize: 14, paddingLeft: 20 }}>
              <li style={{ padding: '8px 0' }}>Create your account and log in.</li>
              <li style={{ padding: '8px 0' }}>Press Find match.</li>
              <li style={{ padding: '8px 0' }}>Solve the problem before your rival.</li>
              <li style={{ padding: '8px 0' }}>Watch your rating change.</li>
            </ol>
          </div>
        </div>

        <div className="x" style={{ maxWidth: '1000px', padding: '56px 0', margin: '0 auto' }}>
          <h3 style={{ fontSize: 'clamp(24px, 3.5vw, 40px)', color: '#ffc400', margin: '0 0 20px' }}>Same problem. Two minds. <small style={{ color: '#ff5a6b', fontSize: 11 }}>Demo</small></h3>
          <div className="duo" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
            <article style={{ minWidth: 0, background: '#0d0808cc', border: '1px solid #3a2a10', borderRadius: 16, padding: 22 }}>
              <h4 style={{ margin: '0 0 8px', fontSize: 17 }}>You <span></span></h4>
              <pre style={{ font: '12px/1.7 monospace', height: 170, overflow: 'auto', margin: '0 0 10px', color: '#c9c2bd' }}></pre>
              <i style={{ display: 'block', height: 5, width: 0, background: '#ffc400', transition: 'width .2s' }}></i>
            </article>
            <article style={{ minWidth: 0, background: '#0d0808cc', border: '1px solid #3a2a10', borderRadius: 16, padding: 22 }}>
              <h4 style={{ margin: '0 0 8px', fontSize: 17 }}>Rival <span></span></h4>
              <pre style={{ font: '12px/1.7 monospace', height: 170, overflow: 'auto', margin: '0 0 10px', color: '#c9c2bd' }}></pre>
              <i style={{ display: 'block', height: 5, width: 0, background: '#ffc400', transition: 'width .2s' }}></i>
            </article>
          </div>
        </div>
        <div className="x climb" style={{ maxWidth: '1000px', padding: '56px 0', margin: '0 auto' }}>
          <h3 style={{ fontSize: 'clamp(24px, 3.5vw, 40px)', color: '#ffc400', margin: '0 0 20px' }}>Every match moves you. <small style={{ color: '#ff5a6b', fontSize: 11 }}>Sample data</small></h3>
          <svg viewBox="0 0 600 220" width="100%" role="img" aria-label="Sample rating line rising over time" style={{ display: 'block' }}>
            <path pathLength={1} fill="none" stroke="#ffc400" strokeWidth={5} d="M20 190L100 160L180 130L260 160L340 115L420 135L500 85L580 40" style={{ strokeDasharray: 1, strokeDashoffset: 1, transition: 'stroke-dashoffset 2.5s ease .3s' }} />
          </svg>
        </div>

        <section id="end" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-start', padding: '24px 7vw' }}>
          <h2 style={{ fontSize: 'clamp(34px, 6vw, 86px)', lineHeight: 1.08, margin: '0 0 18px', fontWeight: 800 }}>
            Code.<br />Compete.<em style={{ display: 'block', fontStyle: 'normal', background: 'linear-gradient(90deg, #ff1f38, #ffc400, #ff1f38)', backgroundSize: '200%', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', animation: 'flow 3s linear infinite' }}>Conquer.</em>
          </h2>
          <button onClick={onEnter} style={{ marginTop: 28, color: '#000', background: '#ffc400', padding: '16px 28px', borderRadius: 40, border: 'none', textDecoration: 'none', fontWeight: 800, boxShadow: '0 0 40px #ffc40088', cursor: 'pointer', fontFamily: 'inherit', fontSize: 16 }}>
            Enter the arena
          </button>
        </section>

        <footer style={{ padding: '48px 7vw', background: 'transparent', textShadow: '0 0 6px #000, 0 0 14px #000', borderTop: 'none', fontFamily: 'Inter, system-ui, sans-serif' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 40, maxWidth: 1250, margin: 'auto' }} className="footer-cols">
            <div>
              <div style={{ fontSize: 32, fontWeight: 800, letterSpacing: '-0.04em' }}>clash<span style={{ color: '#ff0505' }}>verse</span></div>
              <b style={{ fontSize: 13 }}>Code. Compete. Conquer.</b>
              <p style={{ color: '#ddd', fontSize: 15, maxWidth: '38ch' }}>Real-time 1v1 coding battles where programmers race to solve the same problem.</p>
            </div>
            <div>
              <h4 style={{ fontSize: 21, margin: '0 0 18px' }}>Company</h4>
              <button className="fl" onClick={() => setActiveDialog('about')} style={{ display: 'block', background: 'none', border: 'none', padding: '7px 0', color: '#fff', fontFamily: 'Inter, system-ui, sans-serif', fontSize: 15, cursor: 'pointer' }}>About ClashVerse</button>
              <button className="fl" onClick={() => setActiveDialog('contact')} style={{ display: 'block', background: 'none', border: 'none', padding: '7px 0', color: '#fff', fontFamily: 'Inter, system-ui, sans-serif', fontSize: 15, cursor: 'pointer' }}>Contact Us</button>
            </div>
            <div>
              <h4 style={{ fontSize: 21, margin: '0 0 18px' }}>Legal</h4>
              <button className="fl" onClick={() => setActiveDialog('terms')} style={{ display: 'block', background: 'none', border: 'none', padding: '7px 0', color: '#fff', fontFamily: 'Inter, system-ui, sans-serif', fontSize: 15, cursor: 'pointer' }}>Terms and Conditions</button>
              <button className="fl" onClick={() => setActiveDialog('privacy')} style={{ display: 'block', background: 'none', border: 'none', padding: '7px 0', color: '#fff', fontFamily: 'Inter, system-ui, sans-serif', fontSize: 15, cursor: 'pointer' }}>Privacy Policy</button>
            </div>
          </div>
          <div style={{ maxWidth: 1250, margin: '36px auto 0', paddingTop: 22, borderTop: '1px solid #333', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13 }}>
            <span>© 2026 ClashVerse. All rights reserved.</span>
            <a href="https://www.linkedin.com/company/clashverse/" target="_blank" rel="noopener" aria-label="ClashVerse on LinkedIn" style={{ display: 'grid', placeContent: 'center', width: 30, height: 30, border: '2px solid #fff', borderRadius: 7, color: '#fff', fontWeight: 800, textShadow: 'none', textDecoration: 'none' }}>in</a>
          </div>
        </footer>
      </div>

      {activeDialog && (
        <div onClick={() => setActiveDialog(null)} style={{ position: 'fixed', inset: 0, background: '#000b', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div onClick={(e) => e.stopPropagation()} style={{ background: '#141212', color: '#fff', border: '1px solid #444', borderRadius: 14, maxWidth: 'min(520px, 90vw)', padding: 26, maxHeight: '80vh', overflowY: 'auto' }}>
            {activeDialog === 'about' && (
              <>
                <h4 style={{ fontSize: 21, margin: '0 0 18px' }}>About ClashVerse</h4>
                <p style={{ fontSize: 13, color: '#c9c2bd', margin: '0 0 10px' }}>ClashVerse is a real-time 1v1 coding arena, built in India for programmers who want practice to feel like a match.</p>
                <p style={{ fontSize: 13, color: '#c9c2bd', margin: '0 0 10px' }}><strong>Why we're building it</strong><br />Practising alone is easy to put off. You get stuck, close the tab and promise to return tomorrow. A real opponent and a running clock give you a reason to stay and finish.</p>
                <p style={{ fontSize: 13, color: '#c9c2bd', margin: '0 0 10px' }}><strong>How it works</strong><br />Press Find match, meet another programmer and race to solve the same problem. Your rating, wins and losses show how you're doing, and the leaderboard shows where you stand.</p>
                <p style={{ fontSize: 13, color: '#c9c2bd', margin: '0 0 10px' }}><strong>Who it's for</strong><br />Students preparing for placements, self-taught coders, and anyone who enjoys a friendly rivalry.</p>
                <p style={{ fontSize: 13, color: '#c9c2bd', margin: '0 0 10px' }}><strong>What's next</strong><br />We're working on AI assistance to help when you're stuck. We're still early, and player feedback will shape what comes after.</p>
                <p style={{ fontSize: 13, color: '#c9c2bd', margin: '0 0 10px' }}><strong>Our vision</strong><br />To build a community where programmers learn by competing, and improve one battle at a time.</p>
                <p style={{ fontSize: 13, color: '#c9c2bd', margin: '0 0 10px' }}><strong>Code. Compete. Conquer.</strong></p>
              </>
            )}
            {activeDialog === 'contact' && (
              <>
                <h4 style={{ fontSize: 21, margin: '0 0 18px' }}>Contact Us</h4>
                <p style={{ fontSize: 13, color: '#c9c2bd', margin: '0 0 10px' }}>Bugs and feedback: clashverse.india@gmail.com</p>
              </>
            )}
            {activeDialog === 'privacy' && (
              <>
                <h4 style={{ fontSize: 21, margin: '0 0 18px' }}>Privacy Policy (draft)</h4>
                <p style={{ fontSize: 12, color: '#ff5a6b', margin: '0 0 10px' }}>Last updated: December 2026</p>
                <p style={{ fontSize: 13, color: '#c9c2bd', margin: '0 0 10px' }}><strong>What we collect</strong><br />Your username, login details, match results and rating.</p>
                <p style={{ fontSize: 13, color: '#c9c2bd', margin: '0 0 10px' }}><strong>Why</strong><br />To sign you in, run matches and show the leaderboard.</p>
                <p style={{ fontSize: 13, color: '#c9c2bd', margin: '0 0 10px' }}><strong>Who sees it</strong><br />Other players may see your username and rating. Supabase, Vercel and Render process data to run the service. We do not sell your data.</p>
                <p style={{ fontSize: 13, color: '#c9c2bd', margin: '0 0 10px' }}><strong>Your choices</strong><br />Ask to see, correct or delete your data by emailing clashverse.india@gmail.com.</p>
                <p style={{ fontSize: 13, color: '#c9c2bd', margin: '0 0 10px' }}><strong>Changes</strong><br />If this policy changes, we will update the date above.</p>
              </>
            )}
            {activeDialog === 'terms' && (
              <>
                <h4 style={{ fontSize: 21, margin: '0 0 18px' }}>Terms and Conditions (draft)</h4>
                <p style={{ fontSize: 12, color: '#ff5a6b', margin: '0 0 10px' }}>Last updated: December 2026. By using ClashVerse, you agree to these terms.</p>
                <p style={{ fontSize: 13, color: '#c9c2bd', margin: '0 0 10px' }}><strong>Your account</strong><br />Use one account and keep your password private.</p>
                <p style={{ fontSize: 13, color: '#c9c2bd', margin: '0 0 10px' }}><strong>Fair play</strong><br />No cheating, copied solutions, outside help during a match or rating manipulation.</p>
                <p style={{ fontSize: 13, color: '#c9c2bd', margin: '0 0 10px' }}><strong>Behaviour</strong><br />No abuse, harassment, or attempts to attack or disrupt the service.</p>
                <p style={{ fontSize: 13, color: '#c9c2bd', margin: '0 0 10px' }}><strong>Enforcement</strong><br />Breaking these rules may lead to reset ratings, suspension or a ban.</p>
                <p style={{ fontSize: 13, color: '#c9c2bd', margin: '0 0 10px' }}><strong>Early development</strong><br />Features may change and the service may sometimes be unavailable.</p>
                <p style={{ fontSize: 13, color: '#c9c2bd', margin: '0 0 10px' }}><strong>Questions</strong><br />Email clashverse.india@gmail.com.</p>
              </>
            )}
            <button onClick={() => setActiveDialog(null)} style={{ marginTop: 18, background: '#ffc400', border: 'none', borderRadius: 8, padding: '10px 20px', fontWeight: 800, cursor: 'pointer' }}>Close</button>
          </div>
        </div>
      )}

      <style jsx global>{`
        @keyframes flow { to { background-position: 200%; } }
        @keyframes off { to { opacity: 0; visibility: hidden; } }
        @keyframes run { to { translate: -50%; } }
        @keyframes cut { from { scale: 0 1; } to { scale: 1.2 1; opacity: 0; } }
        @keyframes wipe { 0% { left: -60vw; opacity: 1; } 100% { left: 130vw; opacity: 1; } }
        .ch { display: inline-block; opacity: 0; translate: 0 .6em; rotate: 12deg; transition: .45s cubic-bezier(.2,1.5,.4,1); }
        .lit .ch { opacity: 1; translate: 0; rotate: 0deg; }
        em.ch { display: block; }
        .b, .x { opacity: 0; translate: 0 60px; scale: .95; transition: opacity .8s, translate .8s cubic-bezier(.2,.8,.2,1), scale .8s; }
        .b.in, .x.in { opacity: 1; translate: 0; scale: 1; }
        .x { max-width: 1000px; padding: 56px 0; }
        .duo article { min-width: 0; background: #0d0808cc; }
        .duo pre { font: 12px/1.7 monospace; height: 170px; overflow: auto; margin: 0 0 10px; color: #c9c2bd; }
        .duo i { display: block; height: 5px; width: 0; background: #ffc400; transition: width .2s; }
        .climb path { stroke-dasharray: 1; stroke-dashoffset: 1; }
        .climb.in path { stroke-dashoffset: 0; transition: stroke-dashoffset 2.5s ease .3s; }
        .slash { position: fixed; z-index: 25; width: 180px; height: 3px; margin: -1px -90px; background: linear-gradient(90deg, transparent, #fff, #ff1f38, transparent); pointer-events: none; animation: cut .35s both; }
        .footer-cols { grid-template-columns: repeat(3, 1fr); }
        @media (max-width: 700px) {
          .footer-cols { grid-template-columns: 1fr; }
        }
        @media (prefers-reduced-motion: reduce) {
          #boot, .slash { display: none; }
          .tick div { animation: none; }
          .b, .x { opacity: 1; translate: 0; scale: 1; }
          .climb path { stroke-dashoffset: 0; }
          .ch { opacity: 1; translate: 0; rotate: 0deg; }
        }
        canvas { background: transparent !important; }
      `}</style>
    </div>
  );
}
