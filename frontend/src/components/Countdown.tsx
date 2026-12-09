import { useEffect, useState } from 'react';
import { formatDuration } from '../lib/format';

type CountdownProps = {
  target: number;
  label: string;
  doneLabel: string;
  note?: string;
};

function parts(totalSeconds: number) {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const days = Math.floor(clamped / 86400);
  const hours = Math.floor((clamped % 86400) / 3600);
  const minutes = Math.floor((clamped % 3600) / 60);
  const seconds = clamped % 60;
  return { days, hours, minutes, seconds };
}

export function Countdown({ target, label, doneLabel, note }: CountdownProps) {
  const [now, setNow] = useState(() => Math.floor(Date.now() / 1000));

  useEffect(() => {
    const id = window.setInterval(() => setNow(Math.floor(Date.now() / 1000)), 1000);
    return () => window.clearInterval(id);
  }, []);

  const remaining = target - now;
  const done = remaining <= 0;
  const p = parts(remaining);

  return (
    <div className="border border-ink-100/10 bg-ink-100/[0.02] p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-400">{label}</p>
          {note ? <p className="mt-2 text-sm text-ink-300">{note}</p> : null}
        </div>
        <span className={`font-mono text-[11px] tracking-[0.16em] ${done ? 'text-moss-400' : 'text-ember-400'}`}>
          {done ? 'REACHED' : 'LIVE'}
        </span>
      </div>

      {done ? (
        <p className="mt-6 font-display text-3xl text-ink-100">{doneLabel}</p>
      ) : (
        <div className="mt-6 grid grid-cols-4 gap-3" aria-label={`${label}: ${formatDuration(remaining)} remaining`}>
          {[
            { value: p.days, label: 'Days' },
            { value: p.hours, label: 'Hours' },
            { value: p.minutes, label: 'Min' },
            { value: p.seconds, label: 'Sec' },
          ].map((item) => (
            <div key={item.label} className="border-l border-ink-100/10 pl-3">
              <div className="font-mono text-2xl tabular-nums text-ink-100 sm:text-3xl">
                {String(item.value).padStart(2, '0')}
              </div>
              <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-400">
                {item.label}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
