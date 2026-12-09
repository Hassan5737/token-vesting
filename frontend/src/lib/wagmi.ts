import { createConfig, http } from 'wagmi';
import { sepolia } from 'wagmi/chains';
import { injected } from 'wagmi/connectors';
import { fallback } from 'viem';
import { RPC_URLS } from '../config/contracts';

export const wagmiConfig = createConfig({
  chains: [sepolia],
  connectors: [injected({ shimDisconnect: true })],
  transports: {
    [sepolia.id]: fallback(RPC_URLS.map((url) => http(url))),
  },
  ssr: false,
});
