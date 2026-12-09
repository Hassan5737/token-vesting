import { useQuery } from '@tanstack/react-query';
import { erc20Abi } from 'viem';
import { publicClient } from '../lib/client';
import { tokenVestingAbi } from '../config/abi';
import { VESTING_ADDRESS } from '../config/contracts';
import type { VestingSnapshot } from '../types/vesting';

async function readVesting(): Promise<VestingSnapshot> {
  const [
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
  ] = await Promise.all([
    publicClient.readContract({ address: VESTING_ADDRESS, abi: tokenVestingAbi, functionName: 'token' }),
    publicClient.readContract({ address: VESTING_ADDRESS, abi: tokenVestingAbi, functionName: 'beneficiary' }),
    publicClient.readContract({ address: VESTING_ADDRESS, abi: tokenVestingAbi, functionName: 'start' }),
    publicClient.readContract({ address: VESTING_ADDRESS, abi: tokenVestingAbi, functionName: 'cliff' }),
    publicClient.readContract({ address: VESTING_ADDRESS, abi: tokenVestingAbi, functionName: 'duration' }),
    publicClient.readContract({ address: VESTING_ADDRESS, abi: tokenVestingAbi, functionName: 'INTERVAL' }),
    publicClient.readContract({ address: VESTING_ADDRESS, abi: tokenVestingAbi, functionName: 'totalAmount' }),
    publicClient.readContract({ address: VESTING_ADDRESS, abi: tokenVestingAbi, functionName: 'released' }),
    publicClient.readContract({ address: VESTING_ADDRESS, abi: tokenVestingAbi, functionName: 'vestedAmount' }),
    publicClient.readContract({ address: VESTING_ADDRESS, abi: tokenVestingAbi, functionName: 'releasableAmount' }),
  ]);

  const [tokenBalance, decimals, symbol, name] = await Promise.all([
    publicClient.readContract({ address: token, abi: erc20Abi, functionName: 'balanceOf', args: [VESTING_ADDRESS] }),
    publicClient.readContract({ address: token, abi: erc20Abi, functionName: 'decimals' }),
    publicClient.readContract({ address: token, abi: erc20Abi, functionName: 'symbol' }),
    publicClient.readContract({ address: token, abi: erc20Abi, functionName: 'name' }),
  ]);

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
    refetchInterval: 12_000,
    staleTime: 6_000,
  });
}
