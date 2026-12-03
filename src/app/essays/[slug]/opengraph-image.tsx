import { ImageResponse } from 'next/og';
import { formatDisplayDate, getAllPosts, getPostBySlug } from '@/lib/content';
import { loadOgFonts } from '@/lib/og-fonts';
import { site } from '@/lib/site';

export const runtime = 'nodejs';
export const alt = 'Essay cover card';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export function generateStaticParams() {
  return getAllPosts('essays').map((p) => ({ slug: p.slug }));
}

/**
 * Generates depth-bucketed SVG path strings for a static 3D Aizawa attractor
 * projected onto the right side of the 1200x630 OpenGraph canvas.
 */
function buildAizawaOgPaths(): Array<{ d: string; opacity: string; width: string }> {
  const a = 0.95;
  const b = 0.7;
  const c = 0.6;
  const d = 3.5;
  const e = 0.25;
  const f = 0.1;

  const deriv = (x: number, y: number, z: number) => ({
    x: (z - b) * x - d * y,
    y: d * x + (z - b) * y,
    z: c + a * z - (z * z * z) / 3 - (x * x + y * y) * (1 + e * z) + f * z * x * x * x,
  });

  const dt = 0.014;
  const burnIn = 500;
  const steps = 4200;
  let x = 0.1;
  let y = 0.0;
  let z = 0.0;

  const raw: Array<{ x: number; y: number; z: number }> = [];
  for (let i = 0; i < burnIn + steps; i++) {
    const k1 = deriv(x, y, z);
    const k2 = deriv(x + 0.5 * dt * k1.x, y + 0.5 * dt * k1.y, z + 0.5 * dt * k1.z);
    const k3 = deriv(x + 0.5 * dt * k2.x, y + 0.5 * dt * k2.y, z + 0.5 * dt * k2.z);
    const k4 = deriv(x + dt * k3.x, y + dt * k3.y, z + dt * k3.z);
    x += (dt / 6) * (k1.x + 2 * k2.x + 2 * k3.x + k4.x);
    y += (dt / 6) * (k1.y + 2 * k2.y + 2 * k3.y + k4.y);
    z += (dt / 6) * (k1.z + 2 * k2.z + 2 * k3.z + k4.z);
    if (i >= burnIn) raw.push({ x, y, z });
  }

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

  const yaw = 0.62;
  const pitch = 0.46;
  const roll = -0.14;
  const cyaw = Math.cos(yaw);
  const syaw = Math.sin(yaw);
  const cpitch = Math.cos(pitch);
  const spitch = Math.sin(pitch);
  const croll = Math.cos(roll);
  const sroll = Math.sin(roll);

  const cx = 925;
  const cy = 315;
  const scale = 215;
  const camDist = 3.6;

  const buckets: string[][] = [[], [], []];
  let prevX = 0;
  let prevY = 0;
  let prevZ = 0;

  for (let i = 0; i < raw.length; i += 2) {
    const p = raw[i];
    const nx = (p.x - mx) / maxR;
    const ny = (p.z - mz) / maxR;
    const nz = (p.y - my) / maxR;

    const x1 = nx * cyaw + nz * syaw;
    const z1 = -nx * syaw + nz * cyaw;
    const y2 = ny * cpitch - z1 * spitch;
    const z2 = ny * spitch + z1 * cpitch;
    const x3 = x1 * croll - y2 * sroll;
    const y3 = x1 * sroll + y2 * croll;

    const persp = (camDist / (camDist + z2)) * scale;
    const sx = cx + x3 * persp;
    const sy = cy - y3 * persp;

    if (i > 0) {
      const zMid = (z2 + prevZ) * 0.5;
      const t = Math.max(0, Math.min(0.999, (zMid + 0.95) / 1.9));
      const bIdx = Math.floor(t * 3);
      buckets[bIdx].push(`M${prevX.toFixed(1)} ${prevY.toFixed(1)}L${sx.toFixed(1)} ${sy.toFixed(1)}`);
    }

    prevX = sx;
    prevY = sy;
    prevZ = z2;
  }

  return [
    { d: buckets[0].join(''), opacity: '0.14', width: '0.9' },
    { d: buckets[1].join(''), opacity: '0.26', width: '1.05' },
    { d: buckets[2].join(''), opacity: '0.40', width: '1.2' },
  ];
}

export default async function EssayOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getPostBySlug('essays', slug);
  const title = post?.title ?? site.title;
  const suffix = post?.titleSuffix;
  const subtitle = post?.subtitle ?? site.description;
  const dateLabel = post?.date ? formatDisplayDate(post.date) : '';
  const routePath = `/essays/${slug}`;
  const isBeyondRetrieval = post?.motif === 'beyond-retrieval';

  const allText = [site.name, dateLabel, title, suffix ?? '', subtitle, 'Essay', routePath].join('');
  const fonts = await loadOgFonts(allText);

  if (isBeyondRetrieval) {
    const aizawaPaths = buildAizawaOgPaths();
    const titleWords = title.split(' ');
    return new ImageResponse(
      (
        <div
          style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            backgroundColor: '#F6F8F9',
            color: '#0D1319',
            padding: '54px 68px',
            position: 'relative',
            fontFamily: 'Newsreader, "Noto Serif SC"',
          }}
        >
          {/* Right-side Aizawa strange attractor SVG */}
          <svg
            width="1200"
            height="630"
            viewBox="0 0 1200 630"
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '1200px',
              height: '630px',
            }}
          >
            {aizawaPaths.map((layer, idx) => (
              <path
                key={idx}
                d={layer.d}
                fill="none"
                stroke="#4A6C86"
                strokeOpacity={layer.opacity}
                strokeWidth={layer.width}
                strokeLinecap="round"
              />
            ))}
          </svg>

          {/* Top bar */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              fontSize: 20,
              color: '#50606D',
            }}
          >
            <span>{site.name}</span>
            <span>{dateLabel}</span>
          </div>

          {/* Left monumental title block */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              maxWidth: '610px',
            }}
          >
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                fontSize: 82,
                fontWeight: 300,
                lineHeight: 0.98,
                letterSpacing: '-0.03em',
                color: '#0D1319',
              }}
            >
              {titleWords.length === 2 ? (
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <div style={{ display: 'flex' }}>{titleWords[0]}</div>
                  <div style={{ display: 'flex' }}>{titleWords[1]}</div>
                </div>
              ) : (
                <span>{title}</span>
              )}
            </div>

            {suffix ? (
              <div
                style={{
                  fontSize: 28,
                  fontWeight: 300,
                  lineHeight: 1.3,
                  color: '#50606D',
                  marginTop: 22,
                }}
              >
                {suffix}
              </div>
            ) : null}

            <div
              style={{
                fontSize: 20,
                lineHeight: 1.65,
                color: '#50606D',
                marginTop: 20,
                maxWidth: '500px',
              }}
            >
              {subtitle}
            </div>
          </div>

          {/* Bottom hairline */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingTop: 18,
              borderTop: '1px solid #D0D8DE',
              fontSize: 18,
              color: '#50606D',
            }}
          >
            <span>Essay · 中文 / English</span>
            <span>{routePath}</span>
          </div>
        </div>
      ),
      {
        ...size,
        fonts,
      }
    );
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#F6F8F9',
          color: '#0D1319',
          padding: '56px 68px',
          position: 'relative',
          fontFamily: 'Newsreader, "Noto Serif SC"',
        }}
      >
        {/* Structural untangling background motif (cleanly in right half, never touching subtitle) */}
        <svg
          width="1200"
          height="630"
          viewBox="0 0 1200 630"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '1200px',
            height: '630px',
          }}
        >
          <path
            d="M 670 120 C 760 220, 820 165, 920 195 L 1132 195"
            fill="none"
            stroke="#225475"
            strokeOpacity="0.30"
            strokeWidth="1.5"
          />
          <path
            d="M 650 248 C 750 148, 820 232, 920 195"
            fill="none"
            stroke="#50606D"
            strokeOpacity="0.22"
            strokeWidth="1.2"
            strokeDasharray="4 4"
          />
          <path
            d="M 660 330 C 760 385, 825 280, 920 315 L 1132 315"
            fill="none"
            stroke="#0D1319"
            strokeOpacity="0.65"
            strokeWidth="1.8"
          />
          <path
            d="M 680 205 C 770 318, 825 350, 920 315"
            fill="none"
            stroke="#225475"
            strokeOpacity="0.24"
            strokeWidth="1.2"
          />
          <path
            d="M 660 492 C 770 390, 830 462, 920 435 L 1132 435"
            fill="none"
            stroke="#225475"
            strokeOpacity="0.35"
            strokeWidth="1.5"
          />
          <circle cx="920" cy="195" r="5" fill="#F6F8F9" stroke="#225475" strokeWidth="1.8" />
          <circle cx="920" cy="315" r="5.5" fill="#F6F8F9" stroke="#0D1319" strokeWidth="1.8" />
          <circle cx="920" cy="435" r="5" fill="#F6F8F9" stroke="#225475" strokeWidth="1.8" />
        </svg>

        {/* Top bar */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'baseline',
            fontSize: 20,
            color: '#50606D',
          }}
        >
          <span>{site.name}</span>
          <span>{dateLabel}</span>
        </div>

        {/* Title block */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            maxWidth: '660px',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              fontSize: 64,
              fontWeight: 300,
              lineHeight: 1.08,
              letterSpacing: '-0.02em',
              color: '#0D1319',
            }}
          >
            <span>{title}</span>
            {suffix ? <span style={{ color: '#50606D' }}>{suffix}</span> : null}
          </div>

          <div
            style={{
              fontSize: 22,
              lineHeight: 1.6,
              color: '#50606D',
              marginTop: 24,
              maxWidth: '500px',
            }}
          >
            {subtitle}
          </div>
        </div>

        {/* Bottom hairline */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingTop: 20,
            borderTop: '1px solid #D0D8DE',
            fontSize: 18,
            color: '#50606D',
          }}
        >
          <span>Essay</span>
          <span>{routePath}</span>
        </div>
      </div>
    ),
    {
      ...size,
      fonts,
    }
  );
}
