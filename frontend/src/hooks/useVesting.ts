import { useQuery } from '@tanstack/react-query';
import { erc20Abi } from 'viem';
import { publicClient } from '../lib/client';
import { tokenVestingAbi } from '../config/abi';
import { VESTING_ADDRESS } from '../config/contracts';
import type { VestingSnapshot } from '../types/vesting';

async function readVesting(): Promise<VestingSnapshot> {
  const vestingContract = {
    address: VESTING_ADDRESS,
    abi: tokenVestingAbi,
  } as const;

  const results = await publicClient.multicall({
    contracts: [
      { ...vestingContract, functionName: 'token' },
      { ...vestingContract, functionName: 'beneficiary' },
      { ...vestingContract, functionName: 'start' },
      { ...vestingContract, functionName: 'cliff' },
      { ...vestingContract, functionName: 'duration' },
      { ...vestingContract, functionName: 'INTERVAL' },
      { ...vestingContract, functionName: 'totalAmount' },
      { ...vestingContract, functionName: 'released' },
      { ...vestingContract, functionName: 'vestedAmount' },
      { ...vestingContract, functionName: 'releasableAmount' },
    ],
    allowFailure: false,
  });

  const [token, beneficiary, start, cliff, duration, interval, totalAmount, released, vestedAmount, releasableAmount] = results;

  const tokenMeta = await publicClient.multicall({
    contracts: [
      { address: token, abi: erc20Abi, functionName: 'balanceOf', args: [VESTING_ADDRESS] },
      { address: token, abi: erc20Abi, functionName: 'decimals' },
      { address: token, abi: erc20Abi, functionName: 'symbol' },
      { address: token, abi: erc20Abi, functionName: 'name' },
    ],
    allowFailure: false,
  });

  const [tokenBalance, decimals, symbol, name] = tokenMeta;

  return {
    token,
    beneficiary,
    start,
    cliff,
    duration,
    interval,
    totalAmount,
    released,
    vestedAmount,
    releasableAmount,
    tokenBalance,
    decimals: Number(decimals),
    symbol,
    name,
  };
}

export function useVesting() {
  return useQuery({
    queryKey: ['vesting', VESTING_ADDRESS],
    queryFn: readVesting,
    refetchInterval: () => (document.visibilityState === 'hidden' ? 60_000 : 20_000),
    refetchIntervalInBackground: false,
    staleTime: 10_000,
  });
}
