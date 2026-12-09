import { useEffect, useRef, useState } from 'react';
import { useInView, useReducedMotion } from 'framer-motion';
import { formatTokenAmount } from '../lib/format';

type StatCardsProps = {
  total: bigint;
  vested: bigint;
  released: bigint;
  releasable: bigint;
  decimals: number;
  symbol: string;
  loading: boolean;
};

function useCountUp(target: number, active: boolean, reduce: boolean) {
  const [value, setValue] = useState(0);
  const raf = useRef<number | null>(null);

  useEffect(() => {
    if (!active) return;
    if (reduce) {
      setValue(target);
      return;
    }
    const duration = 900;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(target * eased);
      if (progress < 1) {
        raf.current = window.requestAnimationFrame(tick);
      }
    };
    raf.current = window.requestAnimationFrame(tick);
    return () => {
      if (raf.current) window.cancelAnimationFrame(raf.current);
    };
  }, [target, active, reduce]);

  return value;
}

function StatCard({
  label,
  value,
  decimals,
  symbol,
  note,
  tone,
  loading,
}: {
  label: string;
  value: bigint;
  decimals: number;
  symbol: string;
  note: string;
  tone: 'ember' | 'ink' | 'slate' | 'moss';
  loading: boolean;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  const reduce = useReducedMotion() ?? false;
  const numeric = Number(formatTokenAmount(value, decimals, 6).replace(/,/g, ''));
  const animated = useCountUp(Number.isFinite(numeric) ? numeric : 0, inView && !loading, reduce);
  const display = loading
    ? '—'
    : new Intl.NumberFormat('en-US', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      }).format(animated);

  const toneClass = {
    ember: 'text-ember-300',
    ink: 'text-ink-100',
    slate: 'text-ink-200',
    moss: 'text-moss-400',
  }[tone];

  return (
    <div ref={ref} className="border-t border-ink-100/10 px-1 py-5">
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-400">{label}</p>
      <div className="mt-4 flex items-end gap-2">
        <span className={`font-mono text-3xl tabular-nums tracking-tight sm:text-4xl ${toneClass}`}>
          {display}
        </span>
        <span className="mb-1 font-mono text-xs tracking-[0.14em] text-ink-400">{symbol}</span>
      </div>
      <p className="mt-3 text-sm leading-6 text-ink-400">{note}</p>
    </div>
  );
}

export function StatCards({ total, vested, released, releasable, decimals, symbol, loading }: StatCardsProps) {
  return (
    <div className="grid gap-x-8 gap-y-2 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard label="Total allocation" value={total} decimals={decimals} symbol={symbol} note="Locked in the contract schedule from day one." tone="ink" loading={loading} />
      <StatCard label="Vested so far" value={vested} decimals={decimals} symbol={symbol} note="Earned by time. Still held by the contract until released." tone="ember" loading={loading} />
      <StatCard label="Released" value={released} decimals={decimals} symbol={symbol} note="Already transferred to the beneficiary." tone="slate" loading={loading} />
      <StatCard label="Releasable now" value={releasable} decimals={decimals} symbol={symbol} note="Available to release at this moment." tone="moss" loading={loading} />
    </div>
  );
}
