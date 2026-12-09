import { motion, useReducedMotion } from 'framer-motion';

type VestingMeterProps = {
  total: bigint;
  vested: bigint;
  released: bigint;
  releasable: bigint;
  symbol: string;
};

function ratio(part: bigint, total: bigint) {
  if (total <= 0n) return 0;
  return Number((part * 10_000n) / total) / 10_000;
}

export function VestingMeter({ total, vested, released, releasable, symbol }: VestingMeterProps) {
  const reduce = useReducedMotion();
  const vestedR = ratio(vested, total);
  const releasedR = ratio(released, total);
  const releasableR = ratio(releasable, total);
  const lockedR = Math.max(0, 1 - vestedR);

  const segments = [
    { label: 'Released', value: releasedR, color: '#8A8F96', note: 'Transferred out' },
    { label: 'Releasable', value: releasableR, color: '#8FA887', note: 'Ready now' },
    { label: 'Vested, locked', value: Math.max(0, vestedR - releasedR - releasableR), color: '#E8A86A', note: 'Earned by time' },
    { label: 'Still locked', value: lockedR, color: 'rgba(243,238,232,0.08)', note: 'Not yet earned' },
  ];

  const radius = 132;
  const stroke = 18;
  const c = 2 * Math.PI * radius;
  const gap = 10;
  const usable = c - gap * 3;

  let offset = 0;
  const arcs = segments.map((seg) => {
    const length = usable * seg.value;
    const arc = { ...seg, length, offset };
    offset += length + gap;
    return arc;
  });

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,340px)_1fr] lg:items-center">
      <div className="relative mx-auto w-full max-w-[320px]">
        <svg viewBox="0 0 320 320" className="w-full" role="img" aria-label={`Vesting progress: ${(vestedR * 100).toFixed(1)} percent vested`}>
          <circle cx="160" cy="160" r={radius} fill="none" stroke="rgba(243,238,232,0.06)" strokeWidth={stroke} />
          {arcs.map((arc, index) => (
            <motion.circle
              key={arc.label}
              cx="160"
              cy="160"
              r={radius}
              fill="none"
              stroke={arc.color}
              strokeWidth={stroke}
              strokeLinecap="butt"
              strokeDasharray={`${arc.length} ${c - arc.length}`}
              strokeDashoffset={-arc.offset}
              transform="rotate(-90 160 160)"
              initial={reduce ? false : { opacity: 0, strokeDasharray: `0 ${c}` }}
              animate={{ opacity: 1, strokeDasharray: `${arc.length} ${c - arc.length}` }}
              transition={{ duration: 0.9, delay: 0.15 + index * 0.08, ease: [0.22, 1, 0.36, 1] }}
            />
          ))}
          <g>
            <text x="160" y="148" textAnchor="middle" className="fill-[#F3EEE8] font-[Fraunces] text-[34px]">
              {(vestedR * 100).toFixed(0)}%
            </text>
            <text x="160" y="172" textAnchor="middle" className="fill-[#B8AEA0] font-[IBM_Plex_Mono] text-[10px]" style={{ letterSpacing: '0.18em' }}>
              VESTED
            </text>
            <line x1="120" y1="190" x2="200" y2="190" stroke="rgba(243,238,232,0.12)" />
            <text x="160" y="214" textAnchor="middle" className="fill-[#8F877B] font-[DM_Sans] text-[11px]">
              of total {symbol} allocation
            </text>
          </g>
        </svg>
      </div>

      <div className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          {segments.map((seg) => (
            <div key={seg.label} className="flex items-start gap-3 border-t border-ink-100/10 pt-4">
              <span className="mt-1 h-2.5 w-2.5 flex-none" style={{ backgroundColor: seg.color }} aria-hidden="true" />
              <div>
                <div className="flex items-baseline gap-2">
                  <p className="text-sm text-ink-100">{seg.label}</p>
                  <p className="font-mono text-xs tabular-nums text-ink-300">{(seg.value * 100).toFixed(1)}%</p>
                </div>
                <p className="mt-1 text-sm text-ink-400">{seg.note}</p>
              </div>
            </div>
          ))}
        </div>
        <p className="max-w-xl text-sm leading-6 text-ink-400">
          The ring reads the contract state. Vested value is earned by time; only the releasable
          portion can be transferred right now.
        </p>
      </div>
    </div>
  );
}
