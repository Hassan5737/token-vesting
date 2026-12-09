export type VestingSnapshot = {
  token: `0x${string}`;
  beneficiary: `0x${string}`;
  start: bigint;
  cliff: bigint;
  duration: bigint;
  interval: bigint;
  totalAmount: bigint;
  released: bigint;
  vestedAmount: bigint;
  releasableAmount: bigint;
  tokenBalance: bigint;
  decimals: number;
  symbol: string;
  name: string;
};

export type FundingState = {
  required: bigint;
  balance: bigint;
  funded: boolean;
  deficit: bigint;
};

export type ReleaseLog = {
  hash: `0x${string}`;
  blockNumber: bigint;
  amount: bigint;
  beneficiary: `0x${string}`;
  timestamp: number | null;
};
