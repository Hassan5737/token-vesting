import { formatUnits } from 'viem';

const MAX_FRACTION = 6;

export function formatTokenAmount(value: bigint, decimals: number, maxFraction = 2): string {
  const formatted = formatUnits(value, decimals);
  const [whole, fraction = ''] = formatted.split('.');
  const trimmed = fraction.slice(0, Math.min(maxFraction, MAX_FRACTION)).replace(/0+$/, '');
  const wholeNumber = Number(whole);
  const wholeDisplay = Number.isFinite(wholeNumber)
    ? new Intl.NumberFormat('en-US').format(wholeNumber)
    : whole;
  return trimmed.length > 0 ? `${wholeDisplay}.${trimmed}` : wholeDisplay;
}

export function formatTokenFull(value: bigint, decimals: number): string {
  return formatTokenAmount(value, decimals, decimals);
}

export function formatAddress(address: string, chars = 4): string {
  if (address.length < chars * 2 + 2) return address;
  return `${address.slice(0, chars + 2)}...${address.slice(-chars)}`;
}

export function formatDateTime(timestampSeconds: number): string {
  const date = new Date(timestampSeconds * 1000);
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZoneName: 'short',
  }).format(date);
}

export function formatDate(timestampSeconds: number): string {
  const date = new Date(timestampSeconds * 1000);
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function formatDuration(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const days = Math.floor(clamped / 86400);
  const hours = Math.floor((clamped % 86400) / 3600);
  const minutes = Math.floor((clamped % 3600) / 60);
  const seconds = clamped % 60;

  if (days > 0) {
    return `${days}d ${hours}h ${minutes}m`;
  }
  if (hours > 0) {
    return `${hours}h ${minutes}m ${seconds}s`;
  }
  return `${minutes}m ${seconds}s`;
}

export function toNumberSafe(value: bigint): number {
  const max = BigInt(Number.MAX_SAFE_INTEGER);
  if (value > max) return Number.MAX_SAFE_INTEGER;
  if (value < -max) return -Number.MAX_SAFE_INTEGER;
  return Number(value);
}
