'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * Quiet living structural motif for "Less is more (perhaps)".
 * Three primary horizontal architectural primitives with auxiliary tangled
 * strands that smoothly untangle on load or on user toggle / cursor glide.
 */
export function StructuralHeroCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [mode, setMode] = useState<'clean' | 'tangled'>('clean');
  const targetRef = useRef(0.04);

  useEffect(() => {
    targetRef.current = mode === 'clean' ? 0.04 : 0.92;
  }, [mode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let cw = 0;
    let ch = 0;
    let rafId = 0;
    let tAnim = 0;
    let tangling = prefersReduced ? 0.04 : 0.85;
    const ptr = { x: -999, y: -999, active: false };

    const tracks = [-1, 0, 1];
    const aux = [
      { from: -1, to: 0, phase: 0.4 },
      { from: 0, to: 1, phase: 1.7 },
      { from: -1, to: 1, phase: 2.9 },
      { from: 1, to: -1, phase: 4.1 },
      { from: 0, to: -1, phase: 5.2 },
      { from: 1, to: 0, phase: 0.9 },
    ];

    function isDarkTheme(): boolean {
      const attr = document.documentElement.getAttribute('data-theme');
      if (attr === 'dark') return true;
      if (attr === 'light') return false;
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }

    function resize() {
      const parent = canvas?.parentElement;
      if (!parent || !canvas || !ctx) return;
      const r = parent.getBoundingClientRect();
      if (!r.width) return;
      cw = r.width;
      ch = r.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function onPointerMove(e: MouseEvent | TouchEvent) {
      if (!canvas) return;
      const r = canvas.getBoundingClientRect();
      const pt = 'touches' in e ? e.touches[0] : e;
      if (!pt) return;
      ptr.x = pt.clientX - r.left;
      ptr.y = pt.clientY - r.top;
      ptr.active = true;
    }

    function onPointerLeave() {
      ptr.active = false;
    }

    function draw() {
      if (!ctx || !cw) return;
      ctx.clearRect(0, 0, cw, ch);

      tangling += (targetRef.current - tangling) * (prefersReduced ? 0.25 : 0.032);

      const dark = isDarkTheme();
      const compact = cw < 560;
      const xStart = compact ? cw * 0.04 : cw * 0.48;
      const xEnd = cw * 0.98;
      const yCenter = compact ? ch * 0.21 : ch * 0.44;
      const trackGap = compact ? 28 : 60;

      const inkRGB = dark ? '226, 232, 237' : '24, 34, 43';
      const accRGB = dark ? '127, 176, 214' : '39, 88, 121';
      const muteRGB = dark ? '136, 152, 166' : '91, 106, 118';
      const bgFill = dark ? '#11161B' : '#F6F8F9';

      const steps = 64;

      aux.forEach((a) => {
        const y0 = yCenter + a.from * trackGap;
        const y1 = yCenter + a.to * trackGap;
        ctx.beginPath();
        for (let i = 0; i <= steps; i++) {
          const u = i / steps;
          const x = xStart + (xEnd - xStart) * u;
          const env = Math.sin(Math.PI * u);
          const base = y1 + (y0 - y1) * (1 - u) * tangling;
          const wave =
            Math.sin(u * Math.PI * 2.5 + tAnim * 0.7 + a.phase) *
            trackGap *
            0.58 *
            env *
            tangling;
          let y = base + wave;

          if (ptr.active) {
            const dx = x - ptr.x;
            const dy = y - ptr.y;
            const push = Math.exp(-(dx * dx + dy * dy) / (compact ? 4500 : 12000)) * env;
            y += push * (a.from >= 0 ? 15 : -15);
          }

          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        const alpha = 0.05 + tangling * 0.28;
        ctx.strokeStyle = `rgba(${muteRGB}, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 0.9;
        ctx.stroke();
      });

      tracks.forEach((tr, idx) => {
        const yBase = yCenter + tr * trackGap;
        ctx.beginPath();
        for (let i = 0; i <= steps; i++) {
          const u = i / steps;
          const x = xStart + (xEnd - xStart) * u;
          const env = Math.sin(Math.PI * u);
          const wobble =
            Math.sin(u * Math.PI * 2 + tAnim * 0.6 + idx * 2.1) *
            (compact ? 14 : 26) *
            env *
            tangling;
          let y = yBase + wobble;

          if (ptr.active) {
            const dx = x - ptr.x;
            const dy = y - ptr.y;
            const push = Math.exp(-(dx * dx + dy * dy) / (compact ? 4500 : 12000)) * env;
            y += push * (tr === 0 ? 10 : tr * 14);
          }

          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }

        const isCenter = tr === 0;
        ctx.strokeStyle = isCenter
          ? `rgba(${inkRGB}, ${(0.45 + (1 - tangling) * 0.35).toFixed(3)})`
          : `rgba(${accRGB}, ${(0.32 + (1 - tangling) * 0.42).toFixed(3)})`;
        ctx.lineWidth = isCenter ? 1.5 : 1.2;
        ctx.stroke();

        [xStart, xEnd].forEach((nx) => {
          ctx.beginPath();
          ctx.arc(nx, yBase, isCenter ? 3 : 2.6, 0, Math.PI * 2);
          ctx.fillStyle = bgFill;
          ctx.fill();
          ctx.lineWidth = 1.25;
          ctx.strokeStyle = isCenter ? `rgba(${inkRGB}, 0.72)` : `rgba(${accRGB}, 0.72)`;
          ctx.stroke();
        });
      });
    }

    function loop() {
      if (!prefersReduced) tAnim += 0.014;
      draw();
      rafId = window.requestAnimationFrame(loop);
    }

    resize();
    window.addEventListener('resize', resize);
    canvas.addEventListener('mousemove', onPointerMove);
    canvas.addEventListener('touchstart', onPointerMove, { passive: true });
    canvas.addEventListener('touchmove', onPointerMove, { passive: true });
    canvas.addEventListener('mouseleave', onPointerLeave);
    canvas.addEventListener('touchend', onPointerLeave);

    loop();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('mousemove', onPointerMove);
      canvas.removeEventListener('touchstart', onPointerMove);
      canvas.removeEventListener('touchmove', onPointerMove);
      canvas.removeEventListener('mouseleave', onPointerLeave);
      canvas.removeEventListener('touchend', onPointerLeave);
    };
  }, []);

  return (
    <>
      <div className="absolute inset-0 select-none">
        <canvas
          ref={canvasRef}
          className="w-full h-full block"
          aria-label="复杂耦合线条平稳展开为清晰独立结构的交互图景"
        />
      </div>

      <div
        className="relative sm:absolute sm:bottom-1 sm:right-0 z-20 mt-6 sm:mt-0 flex items-baseline gap-5 t-meta"
        role="tablist"
        aria-label="首屏结构状态切换"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'tangled'}
          onClick={() => setMode('tangled')}
          className="pb-1 cursor-pointer transition-colors"
          style={{
            color: mode === 'tangled' ? 'var(--s-tension)' : 'var(--s-muted)',
            borderBottom:
              mode === 'tangled'
                ? '1.5px solid var(--s-tension)'
                : '1.5px solid transparent',
          }}
        >
          耦合态
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'clean'}
          onClick={() => setMode('clean')}
          className="pb-1 cursor-pointer transition-colors"
          style={{
            color: mode === 'clean' ? 'var(--s-accent)' : 'var(--s-muted)',
            borderBottom:
              mode === 'clean'
                ? '1.5px solid var(--s-accent)'
                : '1.5px solid transparent',
          }}
        >
          归位态
        </button>
      </div>
    </>
  );
}
