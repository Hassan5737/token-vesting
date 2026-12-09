import { useMemo, useState } from 'react';
import { SectionLabel } from './SectionLabel';
import { buildSchedule, nextUnlockAt, releasableAmountAt, vestedAmountAt } from '../lib/vesting';
import { formatDate, formatDateTime, formatTokenAmount } from '../lib/format';
import type { VestingSnapshot } from '../types/vesting';

type SimulatorProps = {
  snapshot?: VestingSnapshot;
};

const DAY = 86_400n;
const MONTH = 30n;

function clamp(value: bigint, min: bigint, max: bigint) {
  if (value < min) return min;
  if (value > max) return max;
  return value;
}

function parseAmount(input: string, decimals: number): bigint | null {
  const clean = input.trim();
  if (!/^\d+(\.\d+)?$/.test(clean)) return null;
  const [whole, fraction = ''] = clean.split('.');
  if (fraction.length > decimals) return null;
  const padded = (fraction + '0'.repeat(decimals)).slice(0, decimals);
  try {
    return BigInt(whole) * 10n ** BigInt(decimals) + BigInt(padded || '0');
  } catch {
    return null;
  }
}

export function Simulator({ snapshot }: SimulatorProps) {
  const [offsetDays, setOffsetDays] = useState(0);
  const [whatIfAmount, setWhatIfAmount] = useState('100');
  const [whatIfMonths, setWhatIfMonths] = useState('12');
  const [whatIfCliff, setWhatIfCliff] = useState('3');

  const decimals = snapshot?.decimals ?? 6;
  const symbol = snapshot?.symbol ?? 'USDC';

  const sim = useMemo(() => {
    if (!snapshot) return null;
    const end = snapshot.start + snapshot.duration;
    const maxDays = Number((snapshot.duration + DAY - 1n) / DAY) + 30;
    const safeOffset = Math.min(Math.max(0, offsetDays), maxDays);
    const selected = snapshot.start + BigInt(safeOffset) * DAY;
    const clampedSelected = clamp(selected, snapshot.start, end + 30n * DAY);
    const vested = vestedAmountAt(clampedSelected, snapshot);
    const releasable = releasableAmountAt(clampedSelected, snapshot);
    const next = nextUnlockAt(clampedSelected, snapshot);
    const status =
      clampedSelected < snapshot.cliff
        ? 'Before cliff'
        : clampedSelected >= end
          ? 'Fully vested'
          : 'Vesting in progress';
    return { end, maxDays, safeOffset, selected: clampedSelected, vested, releasable, next, status };
  }, [snapshot, offsetDays]);

  const whatIf = useMemo(() => {
    const amount = parseAmount(whatIfAmount, decimals);
    const months = Number.parseInt(whatIfMonths, 10);
    const cliffMonths = Number.parseInt(whatIfCliff, 10);
    if (amount === null || amount <= 0n) return { error: 'Enter a valid allocation amount.', rows: [] as ReturnType<typeof buildSchedule> };
    if (!Number.isFinite(months) || months <= 0 || months > 120) {
      return { error: 'Vesting duration must be between 1 and 120 months.', rows: [] as ReturnType<typeof buildSchedule> };
    }
    if (!Number.isFinite(cliffMonths) || cliffMonths < 0 || cliffMonths > months) {
      return { error: 'Cliff must be between 0 and the vesting duration.', rows: [] as ReturnType<typeof buildSchedule> };
    }
    const start = 0n;
    const duration = BigInt(months) * MONTH * DAY;
    const cliff = BigInt(cliffMonths) * MONTH * DAY;
    const interval = 90n * DAY;
    const schedule = buildSchedule({
      start,
      cliff,
      duration,
      interval,
      totalAmount: amount,
    });
    return { error: null as string | null, rows: schedule, amount, months, cliffMonths };
  }, [whatIfAmount, whatIfMonths, whatIfCliff, decimals]);

  return (
    <section className="border-b border-ink-100/10 py-14 md:py-18" aria-labelledby="sim-heading">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <SectionLabel index="03" label="Time travel" />
          <h2 id="sim-heading" className="font-display text-3xl tracking-[-0.02em] text-ink-100 sm:text-4xl">
            Move the clock. See the math.
          </h2>
          <p className="mt-4 max-w-2xl text-base leading-7 text-ink-300">
            This simulator applies the same formula as the contract, calculated in your browser with
            exact integer math. It does not read or write on-chain state.
          </p>
        </div>
        <span className="inline-flex w-fit items-center border border-ember-400/25 bg-ember-400/[0.06] px-3 py-1.5 font-mono text-[10px] tracking-[0.18em] text-ember-300">
          SIMULATION, NOT ON-CHAIN
        </span>
      </div>

      <div className="mt-10 grid gap-8 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <div className="border border-ink-100/10 bg-base-950/40 p-6 sm:p-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-400">Schedule scrubber</p>
          {snapshot && sim ? (
            <>
              <div className="mt-6 flex items-end justify-between gap-4">
                <div>
                  <p className="font-display text-3xl text-ink-100 sm:text-4xl">
                    Day {sim.safeOffset}
                  </p>
                  <p className="mt-2 font-mono text-xs tracking-[0.06em] text-ink-400">
                    {formatDateTime(Number(sim.selected))}
                  </p>
                </div>
                <p className="font-mono text-[11px] tracking-[0.16em] text-ember-300">{sim.status.toUpperCase()}</p>
              </div>

              <div className="mt-8">
                <label htmlFor="time-scrub" className="sr-only">
                  Select a day in the vesting schedule
                </label>
                <input
                  id="time-scrub"
                  type="range"
                  min={0}
                  max={sim.maxDays}
                  value={sim.safeOffset}
                  onChange={(event) => setOffsetDays(Number(event.target.value))}
                  className="w-full accent-[#E8A86A]"
                  aria-describedby="time-scrub-help"
                />
                <div className="mt-2 flex justify-between font-mono text-[10px] tracking-[0.14em] text-ink-500">
                  <span>DAY 0</span>
                  <span>CLIFF</span>
                  <span>END</span>
                </div>
                <p id="time-scrub-help" className="mt-3 text-sm leading-6 text-ink-400">
                  Drag to any point in the schedule. The values update using the contract&apos;s vesting formula.
                </p>
              </div>

              <div className="mt-8 grid gap-px bg-ink-100/10 sm:grid-cols-3">
                <div className="bg-base-900 p-4">
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-400">Vested at this moment</p>
                  <p className="mt-3 font-mono text-2xl tabular-nums text-ember-300">
                    {formatTokenAmount(sim.vested, decimals)}
                    <span className="ml-2 text-xs text-ink-400">{symbol}</span>
                  </p>
                </div>
                <div className="bg-base-900 p-4">
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-400">Releasable at this moment</p>
                  <p className="mt-3 font-mono text-2xl tabular-nums text-moss-400">
                    {formatTokenAmount(sim.releasable, decimals)}
                    <span className="ml-2 text-xs text-ink-400">{symbol}</span>
                  </p>
                </div>
                <div className="bg-base-900 p-4">
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-400">Next unlock</p>
                  <p className="mt-3 text-sm leading-6 text-ink-100">
                    {sim.next ? formatDate(Number(sim.next)) : 'No further unlocks'}
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-ink-400">
                    {sim.next ? formatDateTime(Number(sim.next)) : 'Schedule complete'}
                  </p>
                </div>
              </div>
            </>
          ) : (
            <div className="mt-6 space-y-4">
              <div className="h-10 w-40 animate-pulse bg-ink-100/[0.06]" />
              <div className="h-3 w-full animate-pulse bg-ink-100/[0.06]" />
              <div className="h-24 w-full animate-pulse bg-ink-100/[0.06]" />
            </div>
          )}
        </div>

        <div className="border border-ink-100/10 bg-base-950/40 p-6 sm:p-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-400">What-if calculator</p>
          <p className="mt-3 text-sm leading-6 text-ink-300">
            Change the inputs to see how a stepped vesting schedule would look. This uses the same
            90-day interval and 30-day month convention as the contract.
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <label className="block">
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-400">Allocation ({symbol})</span>
              <input
                value={whatIfAmount}
                onChange={(event) => setWhatIfAmount(event.target.value)}
                inputMode="decimal"
                className="mt-2 w-full border border-ink-100/15 bg-base-900 px-3 py-2.5 font-mono text-sm text-ink-100 outline-none transition focus:border-ember-400/60"
              />
            </label>
            <label className="block">
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-400">Vesting months</span>
              <input
                value={whatIfMonths}
                onChange={(event) => setWhatIfMonths(event.target.value)}
                inputMode="numeric"
                className="mt-2 w-full border border-ink-100/15 bg-base-900 px-3 py-2.5 font-mono text-sm text-ink-100 outline-none transition focus:border-ember-400/60"
              />
            </label>
            <label className="block">
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-400">Cliff months</span>
              <input
                value={whatIfCliff}
                onChange={(event) => setWhatIfCliff(event.target.value)}
                inputMode="numeric"
                className="mt-2 w-full border border-ink-100/15 bg-base-900 px-3 py-2.5 font-mono text-sm text-ink-100 outline-none transition focus:border-ember-400/60"
              />
            </label>
          </div>

          {whatIf.error ? (
            <p className="mt-4 border border-danger-400/20 bg-danger-400/[0.06] px-4 py-3 text-sm text-danger-400">
              {whatIf.error}
            </p>
          ) : (
            <div className="mt-6 overflow-x-auto">
              <table className="w-full min-w-[420px] border-collapse text-left text-sm">
                <caption className="sr-only">What-if unlock schedule</caption>
                <thead>
                  <tr className="border-b border-ink-100/10 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-400">
                    <th className="py-3 pr-4 font-normal">Milestone</th>
                    <th className="py-3 pr-4 font-normal">Day</th>
                    <th className="py-3 pr-4 font-normal">Vested</th>
                    <th className="py-3 font-normal">Share</th>
                  </tr>
                </thead>
                <tbody>
                  {whatIf.rows.map((row) => {
                    const total = whatIf.amount ?? 0n;
                    const day = Number(row.time / DAY);
                    const share = total > 0n ? Number((row.vested * 10_000n) / total) / 100 : 0;
                    return (
                      <tr key={`${row.label}-${row.time.toString()}`} className="border-b border-ink-100/[0.06] text-ink-300">
                        <td className="py-3 pr-4 text-ink-200">{row.label}</td>
                        <td className="py-3 pr-4 font-mono text-xs text-ink-400">{day}</td>
                        <td className="py-3 pr-4 font-mono text-xs tabular-nums text-ink-100">
                          {formatTokenAmount(row.vested, decimals)} {symbol}
                        </td>
                        <td className="py-3 font-mono text-xs tabular-nums text-ember-300">{share.toFixed(2)}%</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
