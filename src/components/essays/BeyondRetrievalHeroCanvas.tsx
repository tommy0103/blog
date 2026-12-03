'use client';

import { useEffect, useRef } from 'react';

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

/**
 * Integrates the 3D Aizawa strange attractor via 4th-order Runge-Kutta (RK4).
 * A single continuous physical trajectory in phase space that naturally carves out
 * a minimal, sculptural toroidal manifold with an axial vortex spine.
 */
function buildAizawaTrajectory(steps = 7200, dt = 0.011, burnIn = 600): Vec3[] {
  const a = 0.95;
  const b = 0.7;
  const c = 0.6;
  const d = 3.5;
  const e = 0.25;
  const f = 0.1;

  const deriv = (x: number, y: number, z: number): Vec3 => ({
    x: (z - b) * x - d * y,
    y: d * x + (z - b) * y,
    z: c + a * z - (z * z * z) / 3 - (x * x + y * y) * (1 + e * z) + f * z * x * x * x,
  });

  let x = 0.1;
  let y = 0.0;
  let z = 0.0;

  const raw: Vec3[] = [];
  const total = burnIn + steps;

  for (let i = 0; i < total; i++) {
    const k1 = deriv(x, y, z);
    const k2 = deriv(x + 0.5 * dt * k1.x, y + 0.5 * dt * k1.y, z + 0.5 * dt * k1.z);
    const k3 = deriv(x + 0.5 * dt * k2.x, y + 0.5 * dt * k2.y, z + 0.5 * dt * k2.z);
    const k4 = deriv(x + dt * k3.x, y + dt * k3.y, z + dt * k3.z);

    x += (dt / 6) * (k1.x + 2 * k2.x + 2 * k3.x + k4.x);
    y += (dt / 6) * (k1.y + 2 * k2.y + 2 * k3.y + k4.y);
    z += (dt / 6) * (k1.z + 2 * k2.z + 2 * k3.z + k4.z);

    if (i >= burnIn) {
      raw.push({ x, y, z });
    }
  }

  // Center and normalize to unit radius
  let mx = 0;
  let my = 0;
  let mz = 0;
  for (const p of raw) {
    mx += p.x;
    my += p.y;
    mz += p.z;
  }
  mx /= raw.length;
  my /= raw.length;
  mz /= raw.length;

  let maxR = 1;
  for (const p of raw) {
    const r = Math.hypot(p.x - mx, p.y - my, p.z - mz);
    if (r > maxR) maxR = r;
  }

  return raw.map((p) => ({
    x: (p.x - mx) / maxR,
    y: (p.z - mz) / maxR, // orient the magnetic axis vertically for balanced silhouette
    z: (p.y - my) / maxR,
  }));
}

const TRAJECTORY: Vec3[] = buildAizawaTrajectory();

/**
 * Minimal, single-line monochrome physical sculpture for the Hero right column.
 * Renders a continuous RK4 Aizawa strange attractor with whisper-thin depth-shaded
 * hairlines that slowly precess in 3D space and tilt gently with cursor motion.
 */
export function BeyondRetrievalHeroCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let cw = 0;
    let ch = 0;
    let rafId = 0;
    let angle = 0.45;
    const ptr = { nx: 0, ny: 0, tx: 0, ty: 0 };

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
      if (!r.width || !r.height) return;
      cw = r.width;
      ch = r.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function onPointerMove(e: MouseEvent) {
      if (!canvas) return;
      const r = canvas.getBoundingClientRect();
      if (!r.width || !r.height) return;
      ptr.tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
      ptr.ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
    }

    function onPointerLeave() {
      ptr.tx = 0;
      ptr.ty = 0;
    }

    function draw() {
      if (!ctx || !cw || !ch) return;
      ctx.clearRect(0, 0, cw, ch);

      ptr.nx += (ptr.tx - ptr.nx) * 0.07;
      ptr.ny += (ptr.ty - ptr.ny) * 0.07;

      const dark = isDarkTheme();
      // Single restrained steel-slate ink (matching Cool-Mineral editorial palette)
      const strokeRGB = dark ? '138, 178, 208' : '74, 108, 134';

      const cx = cw * 0.52;
      const cy = ch * 0.50;
      const scale = Math.min(cw, ch) * 0.44;
      const camDist = 3.6;

      // Expressive multi-axis 3D precession + nutation so the toroidal silhouette
      // continuously unfolds between side profile and polar vortex views
      const yaw = angle + ptr.nx * 0.85;
      const pitch = 0.34 + Math.sin(angle * 0.72) * 0.58 + ptr.ny * 0.65;
      const roll = -0.14 + Math.cos(angle * 0.48) * 0.24;

      const cyaw = Math.cos(yaw);
      const syaw = Math.sin(yaw);
      const cpitch = Math.cos(pitch);
      const spitch = Math.sin(pitch);
      const croll = Math.cos(roll);
      const sroll = Math.sin(roll);

      // Draw in small continuous segments batched into 4 depth bands for uniform silk translucency
      const buckets: Array<Array<[number, number, number, number]>> = [[], [], [], []];
      const total = TRAJECTORY.length;

      let prevX = 0;
      let prevY = 0;
      let prevZ = 0;

      for (let i = 0; i < total; i++) {
        const p = TRAJECTORY[i];
        // Rotate Y (yaw)
        const x1 = p.x * cyaw + p.z * syaw;
        const z1 = -p.x * syaw + p.z * cyaw;
        const y1 = p.y;
        // Rotate X (pitch)
        const y2 = y1 * cpitch - z1 * spitch;
        const z2 = y1 * spitch + z1 * cpitch;
        const x2 = x1;
        // Rotate Z (nutation tilt)
        const x3 = x2 * croll - y2 * sroll;
        const y3 = x2 * sroll + y2 * croll;

        const persp = (camDist / (camDist + z2)) * scale;
        const sx = cx + x3 * persp;
        const sy = cy - y3 * persp;

        if (i > 0) {
          const zMid = (z2 + prevZ) * 0.5;
          const t = Math.max(0, Math.min(0.999, (zMid + 0.95) / 1.9));
          const bIdx = Math.floor(t * 4);
          buckets[bIdx].push([prevX, prevY, sx, sy]);
        }

        prevX = sx;
        prevY = sy;
        prevZ = z2;
      }

      const alphas = dark ? [0.10, 0.18, 0.27, 0.38] : [0.11, 0.19, 0.29, 0.42];
      const widths = [0.6, 0.72, 0.84, 0.96];

      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      for (let b = 0; b < 4; b++) {
        const segs = buckets[b];
        if (!segs.length) continue;
        ctx.beginPath();
        for (let i = 0; i < segs.length; i++) {
          const s = segs[i];
          ctx.moveTo(s[0], s[1]);
          ctx.lineTo(s[2], s[3]);
        }
        ctx.strokeStyle = `rgba(${strokeRGB}, ${alphas[b]})`;
        ctx.lineWidth = widths[b];
        ctx.stroke();
      }
    }

    function loop() {
      if (!prefersReduced) {
        angle += 0.0058;
      }
      draw();
      rafId = window.requestAnimationFrame(loop);
    }

    resize();
    window.addEventListener('resize', resize);
    canvas.addEventListener('mousemove', onPointerMove);
    canvas.addEventListener('mouseleave', onPointerLeave);

    loop();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('mousemove', onPointerMove);
      canvas.removeEventListener('mouseleave', onPointerLeave);
    };
  }, []);

  return (
    <div className="relative w-full h-full select-none">
      <canvas
        ref={canvasRef}
        className="w-full h-full block"
        aria-label="Aizawa 奇异吸引子三维相空间轨线：一条连续动力学轨迹在空间中自然演化出极简而优雅的环面结构"
      />
    </div>
  );
}
