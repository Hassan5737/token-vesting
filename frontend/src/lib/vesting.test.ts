import { describe, expect, it } from 'vitest';
import {
  buildSchedule,
  fundingState,
  nextUnlockAt,
  releasableAmountAt,
  vestedAmountAt,
} from './vesting';

const DAY = 86_400n;
const MONTH = 30n * DAY;
const INTERVAL = 90n * DAY;

const base = {
  start: 1_796_789_565n,
  cliff: 1_796_789_565n + 3n * MONTH,
  duration: 12n * MONTH,
  interval: INTERVAL,
  totalAmount: 100_000_000n,
  released: 0n,
};

describe('vestedAmountAt', () => {
  it('returns 0 before the cliff', () => {
    expect(vestedAmountAt(base.start, base)).toBe(0n);
    expect(vestedAmountAt(base.cliff - 1n, base)).toBe(0n);
  });

  it('matches the 100-token schedule at each unlock', () => {
    expect(vestedAmountAt(base.start + 3n * MONTH, base)).toBe(25_000_000n);
    expect(vestedAmountAt(base.start + 6n * MONTH, base)).toBe(50_000_000n);
    expect(vestedAmountAt(base.start + 9n * MONTH, base)).toBe(75_000_000n);
    expect(vestedAmountAt(base.start + 12n * MONTH, base)).toBe(100_000_000n);
  });

  it('returns the full amount after the schedule ends', () => {
    expect(vestedAmountAt(base.start + 13n * MONTH, base)).toBe(base.totalAmount);
  });

  it('holds the previous step between interval boundaries', () => {
    const justBeforeSixMonths = base.start + 6n * MONTH - 1n;
    const justAfterThreeMonths = base.start + 3n * MONTH + 1n;
    expect(vestedAmountAt(justAfterThreeMonths, base)).toBe(25_000_000n);
    expect(vestedAmountAt(justBeforeSixMonths, base)).toBe(25_000_000n);
  });

  it('handles rounding with a non-divisible allocation', () => {
    const uneven = { ...base, totalAmount: 100n };
    expect(vestedAmountAt(base.start + 3n * MONTH, uneven)).toBe(25n);
    expect(vestedAmountAt(base.start + 6n * MONTH, uneven)).toBe(50n);
    expect(vestedAmountAt(base.start + 9n * MONTH, uneven)).toBe(75n);
    expect(vestedAmountAt(base.start + 12n * MONTH, uneven)).toBe(100n);
  });

  it('keeps dust locked until the final unlock for awkward amounts', () => {
    const uneven = { ...base, totalAmount: 101n };
    expect(vestedAmountAt(base.start + 3n * MONTH, uneven)).toBe(25n);
    expect(vestedAmountAt(base.start + 6n * MONTH, uneven)).toBe(50n);
    expect(vestedAmountAt(base.start + 9n * MONTH, uneven)).toBe(75n);
    expect(vestedAmountAt(base.start + 12n * MONTH, uneven)).toBe(101n);
  });
});

describe('releasableAmountAt', () => {
  it('subtracts what has already been released', () => {
    const released = { ...base, released: 25_000_000n };
    expect(releasableAmountAt(base.start + 6n * MONTH, released)).toBe(25_000_000n);
  });

  it('never returns a negative value', () => {
    const over = { ...base, released: 200_000_000n };
    expect(releasableAmountAt(base.start + 12n * MONTH, over)).toBe(0n);
  });
});

describe('nextUnlockAt', () => {
  it('points to the cliff before the cliff', () => {
    expect(nextUnlockAt(base.start + 1n * DAY, base)).toBe(base.cliff);
  });

  it('points to the next interval during vesting', () => {
    expect(nextUnlockAt(base.cliff, base)).toBe(base.start + 6n * MONTH);
  });

  it('returns null after the schedule ends', () => {
    expect(nextUnlockAt(base.start + 12n * MONTH, base)).toBeNull();
  });
});

describe('buildSchedule', () => {
  it('builds the full stepped schedule', () => {
    const points = buildSchedule(base);
    expect(points[0]).toMatchObject({ label: 'Start', vested: 0n });
    expect(points[points.length - 1]).toMatchObject({ label: 'Fully vested', vested: 100_000_000n });
    const unlocks = points.filter((point) => point.kind === 'unlock' || point.kind === 'end' || point.kind === 'cliff');
    expect(unlocks.map((point) => point.vested)).toContain(25_000_000n);
    expect(unlocks.map((point) => point.vested)).toContain(50_000_000n);
    expect(unlocks.map((point) => point.vested)).toContain(75_000_000n);
  });
});

describe('fundingState', () => {
  it('detects an underfunded contract', () => {
    const state = fundingState(100_000_000n, 0n, 40_000_000n);
    expect(state.funded).toBe(false);
    expect(state.deficit).toBe(60_000_000n);
  });

  it('treats exact required balance as funded', () => {
    const state = fundingState(100_000_000n, 25_000_000n, 75_000_000n);
    expect(state.funded).toBe(true);
    expect(state.deficit).toBe(0n);
  });
});
