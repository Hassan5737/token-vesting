import { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { SectionLabel } from './SectionLabel';
import { buildSchedule, vestedAmountAt } from '../lib/vesting';
import { formatDate, formatTokenAmount } from '../lib/format';
import type { VestingSnapshot } from '../types/vesting';

type TimelineProps = {
  snapshot?: VestingSnapshot;
  now: number;
};

type Point = {
  time: number;
  vested: number;
  label: string;
  kind: 'start' | 'cliff' | 'unlock' | 'end';
};

export function Timeline({ snapshot, now }: TimelineProps) {
  const reduce = useReducedMotion();
  const [active, setActive] = useState<number | null>(null);

  const model = useMemo(() => {
    if (!snapshot) return null;
    const schedule = buildSchedule(snapshot);
    const points: Point[] = schedule.map((point) => ({
      time: Number(point.time),
      vested: Number(point.vested),
      label: point.label,
      kind: point.kind,
    }));
    const start = Number(snapshot.start);
    const end = Number(snapshot.start + snapshot.duration);
    const total = Number(snapshot.totalAmount);
    return { points, start, end, total };
  }, [snapshot]);

  if (!snapshot || !model) {
    return (
      <section className="border-b border-ink-100/10 py-14 md:py-18" aria-labelledby="timeline-heading">
        <SectionLabel index="02" label="Schedule" />
        <h2 id="timeline-heading" className="font-display text-3xl tracking-[-0.02em] text-ink-100 sm:text-4xl">
          The unlock staircase.
        </h2>
        <div className="mt-10 h-72 animate-pulse border border-ink-100/10 bg-ink-100/[0.03]" />
      </section>
    );
  }

  const width = 1120;
  const height = 420;
  const pad = { top: 30, right: 40, bottom: 56, left: 72 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;
  const { start, end, total, points } = model;
  const span = end - start;

  const xFor = (time: number) => pad.left + ((time - start) / span) * innerW;
  const yFor = (value: number) => pad.top + innerH - (value / total) * innerH;
  const nowClamped = Math.min(Math.max(now, start), end);
  const nowX = xFor(nowClamped);
  const nowVested = Number(vestedAmountAt(BigInt(nowClamped), snapshot));

  const stepPath = () => {
    let d = `M ${xFor(points[0].time)} ${yFor(points[0].vested)}`;
    for (let i = 1; i < points.length; i += 1) {
      const prev = points[i - 1];
      const curr = points[i];
      d += ` L ${xFor(curr.time)} ${yFor(prev.vested)}`;
      d += ` L ${xFor(curr.time)} ${yFor(curr.vested)}`;
    }
    return d;
  };

  const areaPath = () => {
    const baseY = yFor(0);
    let d = `M ${xFor(points[0].time)} ${baseY} L ${xFor(points[0].time)} ${yFor(points[0].vested)}`;
    for (let i = 1; i < points.length; i += 1) {
      const prev = points[i - 1];
      const curr = points[i];
      d += ` L ${xFor(curr.time)} ${yFor(prev.vested)}`;
      d += ` L ${xFor(curr.time)} ${yFor(curr.vested)}`;
    }
    const last = points[points.length - 1];
    d += ` L ${xFor(last.time)} ${baseY} Z`;
    return d;
  };

  const yTicks = [0, 0.25, 0.5, 0.75, 1];

  return (
    <section className="border-b border-ink-100/10 py-14 md:py-18" aria-labelledby="timeline-heading">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <SectionLabel index="02" label="Schedule" />
          <h2 id="timeline-heading" className="font-display text-3xl tracking-[-0.02em] text-ink-100 sm:text-4xl">
            The unlock staircase.
          </h2>
          <p className="mt-4 max-w-2xl text-base leading-7 text-ink-300">
            Nothing vests linearly. The contract releases in fixed 90-day steps after a 3-month cliff,
            which is why the line holds, then jumps.
          </p>
        </div>
        <div className="flex items-center gap-5 font-mono text-[11px] tracking-[0.14em] text-ink-400">
          <span className="inline-flex items-center gap-2">
            <span className="h-px w-5 bg-ember-400" aria-hidden="true" />
            VESTED
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-px w-5 bg-ink-100/25" aria-hidden="true" />
            NOW
          </span>
        </div>
      </div>

      <div className="mt-10 border border-ink-100/10 bg-base-950/40 p-3 sm:p-5">
        <div className="overflow-x-auto">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="min-w-[720px] w-full"
            role="img"
            aria-label="Stepped vesting schedule showing zero before cliff, then 25, 50, 75, and 100 percent unlocks at 90 day intervals."
            onMouseLeave={() => setActive(null)}
          >
            <defs>
              <linearGradient id="vestFill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="#E8A86A" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#E8A86A" stopOpacity="0" />
              </linearGradient>
            </defs>

            {yTicks.map((tick) => {
              const y = yFor(total * tick);
              return (
                <g key={tick}>
                  <line x1={pad.left} x2={width - pad.right} y1={y} y2={y} stroke="rgba(243,238,232,0.07)" />
                  <text x={pad.left - 14} y={y + 4} textAnchor="end" className="fill-[#8F877B] font-[IBM_Plex_Mono] text-[11px]">
                    {Math.round(tick * 100)}%
                  </text>
                </g>
              );
            })}

            <line x1={pad.left} x2={pad.left} y1={pad.top} y2={height - pad.bottom} stroke="rgba(243,238,232,0.14)" />
            <line x1={pad.left} x2={width - pad.right} y1={height - pad.bottom} y2={height - pad.bottom} stroke="rgba(243,238,232,0.14)" />

            <motion.path
              d={areaPath()}
              fill="url(#vestFill)"
              initial={reduce ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            />

            <motion.path
              d={stepPath()}
              fill="none"
              stroke="#E8A86A"
              strokeWidth="2.5"
              strokeLinejoin="round"
              initial={reduce ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
            />

            <line
              x1={xFor(Number(snapshot.cliff))}
              x2={xFor(Number(snapshot.cliff))}
              y1={pad.top}
              y2={height - pad.bottom}
              stroke="rgba(216,154,140,0.45)"
              strokeDasharray="5 5"
            />
            <text
              x={xFor(Number(snapshot.cliff)) + 8}
              y={pad.top + 14}
              className="fill-[#D89A8C] font-[IBM_Plex_Mono] text-[10px]"
              style={{ letterSpacing: '0.12em' }}
            >
              CLIFF
            </text>

            <line
              x1={nowX}
              x2={nowX}
              y1={pad.top - 6}
              y2={height - pad.bottom}
              stroke="rgba(243,238,232,0.35)"
              strokeDasharray="3 4"
            />
            <circle cx={nowX} cy={yFor(nowVested)} r="4" fill="#F3EEE8" />
            <text
              x={nowX}
              y={height - pad.bottom + 36}
              textAnchor="middle"
              className="fill-[#D9D2C8] font-[IBM_Plex_Mono] text-[10px]"
              style={{ letterSpacing: '0.12em' }}
            >
              NOW
            </text>

            {points.map((point, index) => {
              const x = xFor(point.time);
              const y = yFor(point.vested);
              const isActive = active === index;
              const showLabel = point.kind !== 'start';
              return (
                <g
                  key={`${point.label}-${point.time}`}
                  onMouseEnter={() => setActive(index)}
                  onFocus={() => setActive(index)}
                  onBlur={() => setActive(null)}
                >
                  <circle
                    cx={x}
                    cy={y}
                    r={isActive ? 5 : 3.5}
                    fill={point.kind === 'end' ? '#E8A86A' : '#1A1815'}
                    stroke="#E8A86A"
                    strokeWidth="2"
                  />
                  <circle
                    cx={x}
                    cy={y}
                    r="12"
                    fill="transparent"
                    tabIndex={0}
                    role="button"
                    aria-label={`${point.label}: ${formatTokenAmount(BigInt(point.vested), snapshot.decimals)} ${snapshot.symbol} on ${formatDate(point.time)}`}
                  />
                  {showLabel ? (
                    <text
                      x={x}
                      y={height - pad.bottom + 22}
                      textAnchor="middle"
                      className="fill-[#8F877B] font-[IBM_Plex_Mono] text-[10px]"
                    >
                      {new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(point.time * 1000)}
                    </text>
                  ) : (
                    <text
                      x={x}
                      y={height - pad.bottom + 22}
                      textAnchor="start"
                      className="fill-[#8F877B] font-[IBM_Plex_Mono] text-[10px]"
                    >
                      Start
                    </text>
                  )}
                  {isActive ? (
                    <g>
                      <rect x={Math.min(x + 10, width - 220)} y={Math.max(y - 62, pad.top)} rx="2" width="190" height="54" fill="#141210" stroke="rgba(243,238,232,0.12)" />
                      <text x={Math.min(x + 20, width - 210)} y={Math.max(y - 40, pad.top + 22)} className="fill-[#F3EEE8] font-[DM_Sans] text-[12px]">
                        {point.label}
                      </text>
                      <text x={Math.min(x + 20, width - 210)} y={Math.max(y - 22, pad.top + 40)} className="fill-[#E8A86A] font-[IBM_Plex_Mono] text-[11px]">
                        {formatTokenAmount(BigInt(point.vested), snapshot.decimals)} {snapshot.symbol}
                      </text>
                    </g>
                  ) : null}
                </g>
              );
            })}
          </svg>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <caption className="sr-only">Vesting schedule unlocks</caption>
            <thead>
              <tr className="border-b border-ink-100/10 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-400">
                <th className="py-3 pr-4 font-normal">Milestone</th>
                <th className="py-3 pr-4 font-normal">Date</th>
                <th className="py-3 pr-4 font-normal">Vested</th>
                <th className="py-3 font-normal">Share</th>
              </tr>
            </thead>
            <tbody>
              {points.map((point) => (
                <tr key={`row-${point.time}-${point.label}`} className="border-b border-ink-100/[0.06] text-ink-300">
                  <td className="py-3 pr-4 text-ink-200">{point.label}</td>
                  <td className="py-3 pr-4 font-mono text-xs text-ink-400">{formatDate(point.time)}</td>
                  <td className="py-3 pr-4 font-mono text-xs tabular-nums text-ink-100">
                    {formatTokenAmount(BigInt(point.vested), snapshot.decimals)} {snapshot.symbol}
                  </td>
                  <td className="py-3 font-mono text-xs tabular-nums text-ember-300">
                    {((point.vested / total) * 100).toFixed(0)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
