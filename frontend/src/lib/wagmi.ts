import { createConfig, http } from 'wagmi';
import { sepolia } from 'wagmi/chains';
import { injected } from 'wagmi/connectors';
import { fallback } from 'viem';
import { RPC_URLS } from '../config/contracts';

const transports = RPC_URLS.map((url) =>
  http(url, {
    batch: { wait: 40 },
    retryCount: 3,
    retryDelay: 400,
    timeout: 10_000,
  }),
);

export const wagmiConfig = createConfig({
  chains: [sepolia],
  connectors: [injected({ shimDisconnect: true })],
  transports: {
    [sepolia.id]: fallback(transports, { rank: true }),
  },
  ssr: false,
});
