import { useQuery } from '@tanstack/react-query';
import { decodeEventLog, erc20Abi, parseAbiItem } from 'viem';
import { publicClient } from '../lib/client';
import { DEPLOY_BLOCK, VESTING_ADDRESS } from '../config/contracts';
import type { ReleaseLog } from '../types/vesting';

const transferEvent = parseAbiItem(
  'event Transfer(address indexed from, address indexed to, uint256 value)',
);

const RANGE = 40_000n;

async function readReleaseHistory(tokenAddress: `0x${string}`): Promise<ReleaseLog[]> {
  const latest = await publicClient.getBlockNumber();
  const fromBlock = DEPLOY_BLOCK > latest ? 0n : DEPLOY_BLOCK;
  const ranges: Array<{ fromBlock: bigint; toBlock: bigint }> = [];

  for (let start = fromBlock; start <= latest; start += RANGE) {
    const end = start + RANGE - 1n > latest ? latest : start + RANGE - 1n;
    ranges.push({ fromBlock: start, toBlock: end });
  }

  const logs = await Promise.all(
    ranges.map((range) =>
      publicClient.getLogs({
        address: tokenAddress,
        event: transferEvent,
        args: { from: VESTING_ADDRESS },
        fromBlock: range.fromBlock,
        toBlock: range.toBlock,
      }),
    ),
  );

  const flat = logs.flat();
  const filtered = flat.filter(
    (log) => log.args.from?.toLowerCase() === VESTING_ADDRESS.toLowerCase(),
  );

  const sorted = filtered.sort((a, b) => {
    const blockDiff = Number((b.blockNumber ?? 0n) - (a.blockNumber ?? 0n));
    if (blockDiff !== 0) return blockDiff;
    return Number((b.logIndex ?? 0) - (a.logIndex ?? 0));
  });

  const blockNumbers = Array.from(
    new Set(sorted.map((log) => log.blockNumber).filter((value): value is bigint => value !== null)),
  ).slice(0, 20);

  const blocks = await Promise.all(
    blockNumbers.map(async (blockNumber) => {
      const block = await publicClient.getBlock({ blockNumber });
      return [blockNumber, Number(block.timestamp)] as const;
    }),
  );
  const blockTime = new Map(blocks);

  return sorted.map((log) => {
    let amount = log.args.value ?? 0n;
    let beneficiary = (log.args.to ?? '0x0000000000000000000000000000000000000000') as `0x${string}`;

    if (log.args.value === undefined || log.args.to === undefined) {
      try {
        const decoded = decodeEventLog({
          abi: erc20Abi,
          data: log.data,
          topics: log.topics,
        });
        if (decoded.eventName === 'Transfer') {
          amount = decoded.args.value;
          beneficiary = decoded.args.to;
        }
      } catch {
        amount = 0n;
      }
    }

    return {
      hash: log.transactionHash as `0x${string}`,
      blockNumber: log.blockNumber ?? 0n,
      amount,
      beneficiary,
      timestamp: log.blockNumber ? blockTime.get(log.blockNumber) ?? null : null,
    };
  });
}

export function useReleaseHistory(tokenAddress: `0x${string}` | undefined) {
  return useQuery({
    queryKey: ['release-history', VESTING_ADDRESS, tokenAddress],
    queryFn: () => readReleaseHistory(tokenAddress as `0x${string}`),
    enabled: Boolean(tokenAddress),
    refetchInterval: () => (document.visibilityState === 'hidden' ? 120_000 : 45_000),
    refetchIntervalInBackground: false,
    staleTime: 30_000,
  });
}
