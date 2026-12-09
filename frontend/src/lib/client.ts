import { createPublicClient, fallback, http } from 'viem';
import { sepolia } from 'viem/chains';
import { RPC_URLS } from '../config/contracts';

export const publicClient = createPublicClient({
  chain: sepolia,
  transport: fallback(RPC_URLS.map((url) => http(url))),
});
