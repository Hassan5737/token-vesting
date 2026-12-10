import { createPublicClient, fallback, http } from 'viem';
import { sepolia } from 'viem/chains';
import { RPC_URLS } from '../config/contracts';

const transports = RPC_URLS.map((url) =>
  http(url, {
    batch: { wait: 40 },
    retryCount: 3,
    retryDelay: 400,
    timeout: 10_000,
  }),
);

export const publicClient = createPublicClient({
  chain: sepolia,
  transport: fallback(transports, { rank: true }),
});
