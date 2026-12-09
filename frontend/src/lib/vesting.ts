export type VestingInput = {
  start: bigint;
  cliff: bigint;
  duration: bigint;
  interval: bigint;
  totalAmount: bigint;
  released: bigint;
};

export type VestingStatus = 'before-start' | 'before-cliff' | 'vesting' | 'complete';

export type SchedulePoint = {
  time: bigint;
  vested: bigint;
  label: string;
  kind: 'start' | 'cliff' | 'unlock' | 'end';
};

export function vestedAmountAt(
  timestamp: bigint,
  input: Pick<VestingInput, 'start' | 'cliff' | 'duration' | 'interval' | 'totalAmount'>,
): bigint {
  const { start, cliff, duration, interval, totalAmount } = input;

  if (timestamp < cliff) {
    return 0n;
  }

  const end = start + duration;
  if (timestamp >= end) {
    return totalAmount;
  }

  if (interval <= 0n || duration <= 0n) {
    return 0n;
  }

  const timeFromStart = timestamp - start;
  const totalIntervals = (duration + interval - 1n) / interval;
  const elapsedIntervals = timeFromStart / interval;

  return (totalAmount * elapsedIntervals) / totalIntervals;
}

export function releasableAmountAt(timestamp: bigint, input: VestingInput): bigint {
  const vested = vestedAmountAt(timestamp, input);
  return vested > input.released ? vested - input.released : 0n;
}

export function vestingStatusAt(timestamp: bigint, input: Pick<VestingInput, 'start' | 'cliff' | 'duration'>): VestingStatus {
  if (timestamp < input.start) return 'before-start';
  if (timestamp < input.cliff) return 'before-cliff';
  if (timestamp >= input.start + input.duration) return 'complete';
  return 'vesting';
}

export function nextUnlockAt(
  timestamp: bigint,
  input: Pick<VestingInput, 'start' | 'cliff' | 'duration' | 'interval' | 'totalAmount'>,
): bigint | null {
  const end = input.start + input.duration;
  if (timestamp >= end) return null;
  if (timestamp < input.cliff) return input.cliff;

  const totalIntervals = (input.duration + input.interval - 1n) / input.interval;
  const elapsed = timestamp <= input.start ? 0n : (timestamp - input.start) / input.interval;
  let candidate = elapsed + 1n;

  while (candidate <= totalIntervals) {
    const point = input.start + candidate * input.interval;
    const effective = point > end ? end : point;
    if (effective > timestamp) {
      return effective;
    }
    candidate += 1n;
  }

  return end > timestamp ? end : null;
}

export function buildSchedule(
  input: Pick<VestingInput, 'start' | 'cliff' | 'duration' | 'interval' | 'totalAmount'>,
): SchedulePoint[] {
  const { start, cliff, duration, interval, totalAmount } = input;
  const end = start + duration;
  const totalIntervals = Number((duration + interval - 1n) / interval);
  const points: SchedulePoint[] = [];

  points.push({ time: start, vested: 0n, label: 'Start', kind: 'start' });

  for (let i = 1; i <= totalIntervals; i += 1) {
    const raw = start + interval * BigInt(i);
    const time = raw > end ? end : raw;
    const vested = vestedAmountAt(time, input);
    const kind = time === cliff ? 'cliff' : time === end ? 'end' : 'unlock';
    const label = time === end ? 'Fully vested' : `Unlock ${i}`;
    points.push({ time, vested, label, kind });
  }

  const hasCliff = points.some((p) => p.time === cliff);
  if (!hasCliff) {
    points.push({ time: cliff, vested: 0n, label: 'Cliff', kind: 'cliff' });
    points.sort((a, b) => (a.time < b.time ? -1 : a.time > b.time ? 1 : 0));
  }

  const deduped: SchedulePoint[] = [];
  for (const point of points) {
    const last = deduped[deduped.length - 1];
    if (last && last.time === point.time) {
      if (point.kind === 'end' || point.kind === 'cliff') {
        deduped[deduped.length - 1] = point;
      }
      continue;
    }
    deduped.push(point);
  }

  return deduped.map((point) => ({
    ...point,
    vested: point.kind === 'end' ? totalAmount : point.vested,
  }));
}

export function fundingState(totalAmount: bigint, released: bigint, balance: bigint) {
  const required = totalAmount > released ? totalAmount - released : 0n;
  const funded = balance >= required;
  const deficit = funded ? 0n : required - balance;
  return { required, balance, funded, deficit };
}
