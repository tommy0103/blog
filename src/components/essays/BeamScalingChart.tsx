'use client';

import { useState } from 'react';

interface DataPoint {
  x: number;
  y: number;
  tag: string;
  n?: string;
  optional500k?: boolean;
}

interface Series {
  id: 'obelisk' | 'stash' | 'exabase' | 'hindsight' | 'grep';
  label: string;
  strokeWidth: number;
  dash?: string;
  marker: 'circle' | 'square';
  r: number;
  bold: boolean;
  points: DataPoint[];
}

const SERIES: Series[] = [
  {
    id: 'obelisk',
    label: 'Obelisk 2.0 (Fact-Only)',
    strokeWidth: 3,
    marker: 'circle',
    r: 5.5,
    bold: true,
    points: [
      { x: 100_000, y: 0.8027, tag: '100K', n: '400Q' },
      { x: 500_000, y: 0.8039, tag: '500K', n: '700Q', optional500k: true },
      { x: 1_000_000, y: 0.8047, tag: '1M', n: '700Q' },
      { x: 10_000_000, y: 0.7495, tag: '10M', n: '200Q' },
    ],
  },
  {
    id: 'stash',
    label: 'Stash',
    strokeWidth: 2.2,
    marker: 'circle',
    r: 4.4,
    bold: false,
    points: [
      { x: 100_000, y: 0.801, tag: '100K' },
      { x: 1_000_000, y: 0.769, tag: '1M' },
      { x: 10_000_000, y: 0.726, tag: '10M' },
    ],
  },
  {
    id: 'exabase',
    label: 'Exabase M-1',
    strokeWidth: 1.7,
    marker: 'circle',
    r: 3.8,
    bold: false,
    points: [
      { x: 100_000, y: 0.769, tag: '100K' },
      { x: 1_000_000, y: 0.75, tag: '1M' },
      { x: 10_000_000, y: 0.68, tag: '10M' },
    ],
  },
  {
    id: 'hindsight',
    label: 'Hindsight',
    strokeWidth: 1.7,
    marker: 'circle',
    r: 3.8,
    bold: false,
    points: [
      { x: 100_000, y: 0.739, tag: '100K' },
      { x: 1_000_000, y: 0.739, tag: '1M' },
      { x: 10_000_000, y: 0.641, tag: '10M' },
    ],
  },
  {
    id: 'grep',
    label: 'grep baseline',
    strokeWidth: 1.7,
    dash: '5 4',
    marker: 'square',
    r: 3.6,
    bold: false,
    points: [
      { x: 100_000, y: 0.72, tag: '100K' },
      { x: 1_000_000, y: 0.657, tag: '1M' },
      { x: 10_000_000, y: 0.528, tag: '10M' },
    ],
  },
];

const SERIES_COLOR: Record<Series['id'], string> = {
  obelisk: 'var(--s-tension)',
  stash: 'var(--s-accent)',
  exabase: 'var(--s-ink)',
  hindsight: 'var(--s-muted)',
  grep: 'var(--s-muted)',
};

const SERIES_OPACITY: Record<Series['id'], number> = {
  obelisk: 1,
  stash: 0.92,
  exabase: 0.72,
  hindsight: 0.72,
  grep: 0.62,
};

const W = 680;
const H = 316;
const M = { top: 24, right: 158, bottom: 48, left: 48 };
const PW = W - M.left - M.right;
const PH = H - M.top - M.bottom;

const X_MIN = Math.log10(80_000);
const X_MAX = Math.log10(18_000_000);
const Y_MIN = 0.45;
const Y_MAX = 0.86;

const sx = (val: number) => M.left + ((Math.log10(val) - X_MIN) / (X_MAX - X_MIN)) * PW;
const sy = (val: number) => M.top + ((Y_MAX - val) / (Y_MAX - Y_MIN)) * PH;

const Y_TICKS = [0.5, 0.6, 0.7, 0.8];

const MINOR_TICKS: number[] = (() => {
  const out = [80_000, 90_000];
  for (const base of [100_000, 1_000_000, 10_000_000]) {
    for (let m = 2; m <= 9; m++) {
      const v = base * m;
      if (v <= 18_000_000) out.push(v);
    }
  }
  return out;
})();

interface BeamScalingChartProps {
  lang?: 'zh' | 'en';
}

export function BeamScalingChart({ lang = 'zh' }: BeamScalingChartProps) {
  const isEn = lang === 'en';
  const [show500k, setShow500k] = useState(true);
  const [showValues, setShowValues] = useState(true);
  const [hovered, setHovered] = useState<{
    series: string;
    tag: string;
    y: number;
    n?: string;
    xPos: number;
    yPos: number;
  } | null>(null);

  const xTicks = [
    { v: 100_000, label: '100K' },
    ...(show500k ? [{ v: 500_000, label: '500K' }] : []),
    { v: 1_000_000, label: '1M' },
    { v: 10_000_000, label: '10M' },
  ];

  // Right-side end-of-line label y-positions with spacing so 10M value & series labels never crowd
  const labelOffsetY: Record<Series['id'], number> = {
    obelisk: 3,
    stash: 7,
    exabase: 4,
    hindsight: 4,
    grep: 4,
  };

  return (
    <figure className="essay-figure-wide my-10 py-2">
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-5">
        <div className="t-meta flex items-baseline gap-2.5" style={{ color: 'var(--s-muted)' }}>
          <span className="tnum">{isEn ? 'Fig. 01' : '图 01'}</span>
          <span style={{ color: 'var(--s-ink)' }}>
            {isEn ? 'BEAM Scaling Curve (100K → 10M)' : 'BEAM Scaling Curve（100K → 10M）'}
          </span>
        </div>
        <div className="flex items-center gap-4 t-meta" style={{ color: 'var(--s-muted)' }}>
          <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={show500k}
              onChange={(e) => setShow500k(e.target.checked)}
              className="accent-[var(--s-tension)]"
            />
            <span>{isEn ? '500K point' : '显示 500K'}</span>
          </label>
          <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={showValues}
              onChange={(e) => setShowValues(e.target.checked)}
              className="accent-[var(--s-tension)]"
            />
            <span>{isEn ? 'Values' : '数值标注'}</span>
          </label>
        </div>
      </div>

      <div className="relative w-full">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto block select-none"
          role="img"
          aria-label="BEAM Scaling Curve：Obelisk 2.0 (Fact-Only) 在 100K、500K、1M、10M 规模上与 Stash、Exabase M-1、Hindsight 及 grep baseline 的对比"
          onMouseLeave={() => setHovered(null)}
        >
          {/* Horizontal gridlines & Y ticks */}
          {Y_TICKS.map((yv) => {
            const y = sy(yv);
            return (
              <g key={yv}>
                <line
                  x1={M.left}
                  x2={W - M.right + 8}
                  y1={y}
                  y2={y}
                  stroke="var(--s-rule-soft)"
                  strokeWidth={1}
                />
                <line
                  x1={M.left - 4}
                  x2={M.left}
                  y1={y}
                  y2={y}
                  stroke="var(--s-muted)"
                  strokeWidth={1}
                />
                <text
                  x={M.left - 9}
                  y={y + 4}
                  textAnchor="end"
                  fill="var(--s-muted)"
                  fontSize="11.5"
                  className="tnum"
                >
                  {Math.round(yv * 100)}%
                </text>
              </g>
            );
          })}

          {/* Axes */}
          <line
            x1={M.left}
            x2={M.left}
            y1={M.top}
            y2={H - M.bottom}
            stroke="var(--s-rule)"
            strokeWidth={1.1}
          />
          <line
            x1={M.left}
            x2={W - M.right + 8}
            y1={H - M.bottom}
            y2={H - M.bottom}
            stroke="var(--s-rule)"
            strokeWidth={1.1}
          />

          {/* Minor log X ticks */}
          {MINOR_TICKS.map((mv) => {
            const x = sx(mv);
            return (
              <line
                key={mv}
                x1={x}
                x2={x}
                y1={H - M.bottom}
                y2={H - M.bottom + 3}
                stroke="var(--s-rule)"
                strokeWidth={0.9}
              />
            );
          })}

          {/* Major X ticks */}
          {xTicks.map((t) => {
            const x = sx(t.v);
            return (
              <g key={t.label}>
                <line
                  x1={x}
                  x2={x}
                  y1={H - M.bottom}
                  y2={H - M.bottom + 6}
                  stroke="var(--s-muted)"
                  strokeWidth={1}
                />
                <text
                  x={x}
                  y={H - M.bottom + 20}
                  textAnchor="middle"
                  fill="var(--s-body)"
                  fontSize="11.5"
                  className="tnum"
                >
                  {t.label}
                </text>
              </g>
            );
          })}

          {/* X-axis label */}
          <text
            x={M.left + PW / 2}
            y={H - 6}
            textAnchor="middle"
            fill="var(--s-muted)"
            fontSize="11"
          >
            {isEn ? 'Context Scale (Tokens, log scale)' : '历史上下文规模（Tokens，对数坐标）'}
          </text>

          {/* Series lines & markers */}
          {SERIES.map((s) => {
            const pts = s.points.filter((p) => show500k || !p.optional500k);
            const pathD = pts
              .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${sx(p.x).toFixed(1)} ${sy(p.y).toFixed(1)}`)
              .join(' ');
            const color = SERIES_COLOR[s.id];
            const opacity = SERIES_OPACITY[s.id];
            const last = pts[pts.length - 1];

            return (
              <g key={s.id} opacity={opacity}>
                <path
                  d={pathD}
                  fill="none"
                  stroke={color}
                  strokeWidth={s.strokeWidth}
                  strokeDasharray={s.dash}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />

                {pts.map((p) => {
                  const cx = sx(p.x);
                  const cy = sy(p.y);
                  return (
                    <g
                      key={`${s.id}-${p.tag}`}
                      className="cursor-pointer"
                      onMouseEnter={() =>
                        setHovered({
                          series: s.label,
                          tag: p.tag,
                          y: p.y,
                          n: p.n,
                          xPos: cx,
                          yPos: cy,
                        })
                      }
                    >
                      {s.marker === 'square' ? (
                        <rect
                          x={cx - s.r}
                          y={cy - s.r}
                          width={s.r * 2}
                          height={s.r * 2}
                          fill={color}
                          stroke="var(--s-bg)"
                          strokeWidth={1.2}
                        />
                      ) : (
                        <circle
                          cx={cx}
                          cy={cy}
                          r={s.r}
                          fill={color}
                          stroke="var(--s-bg)"
                          strokeWidth={1.4}
                        />
                      )}

                      {/* Invisible larger hit target */}
                      <circle cx={cx} cy={cy} r={12} fill="transparent" />

                      {showValues && s.id === 'obelisk' ? (
                        <text
                          x={cx}
                          y={cy - 13}
                          textAnchor="middle"
                          fill={color}
                          fontSize="11"
                          className="tnum"
                        >
                          {(p.y * 100).toFixed(2)}%
                        </text>
                      ) : null}
                    </g>
                  );
                })}

                {/* Right-end direct series label */}
                <text
                  x={sx(last.x) + 12}
                  y={sy(last.y) + labelOffsetY[s.id]}
                  fill={color}
                  fontSize={s.bold ? '11.5' : '11'}
                  fontWeight={s.bold ? 600 : 400}
                >
                  {s.label}
                </text>
              </g>
            );
          })}

          {/* Hover focus ring */}
          {hovered ? (
            <circle
              cx={hovered.xPos}
              cy={hovered.yPos}
              r={8.5}
              fill="none"
              stroke="var(--s-ink)"
              strokeWidth={1}
              strokeOpacity={0.45}
              pointerEvents="none"
            />
          ) : null}
        </svg>

        {hovered ? (
          <div
            className="pointer-events-none absolute top-2 right-2 px-2.5 py-1.5 rounded text-xs tnum"
            style={{
              backgroundColor: 'var(--s-node-fill)',
              border: '1px solid var(--s-rule)',
              color: 'var(--s-ink)',
            }}
          >
            <div>{hovered.series}</div>
            <div style={{ color: 'var(--s-muted)' }}>
              {hovered.tag}
              {hovered.n ? ` (${hovered.n})` : ''} · {(hovered.y * 100).toFixed(2)}%
            </div>
          </div>
        ) : null}
      </div>

      <figcaption className="t-meta mt-3" style={{ color: 'var(--s-muted)' }}>
        {isEn
          ? 'Obelisk 2.0 (Fact-Only) across all four BEAM scales (100 sessions / 2,000 questions): 80.27% (100K) → 80.39% (500K) → 80.47% (1M) → 74.95% (10M). Reference baselines from published figures (Exabase M-1, Hindsight, Stash, and grep baseline).'
          : 'Obelisk 2.0 (Fact-Only) 在 BEAM 全部四个规模（100 会话 / 2,000 题）上的表现：80.27% (100K) → 80.39% (500K) → 80.47% (1M) → 74.95% (10M)。参考基线数据来自对应系统的公开报告（Exabase M-1、Hindsight、Stash 与 grep baseline）。'}
      </figcaption>
    </figure>
  );
}
