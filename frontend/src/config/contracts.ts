import type { Address } from 'viem';

export const CHAIN_ID = 11155111;
export const CHAIN_NAME = 'Sepolia';

export const VESTING_ADDRESS = '0xe1Fd63B137bb4B2Cf7c00E2Aef767C5784F0AD22' as Address;
export const USDC_ADDRESS = '0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238' as Address;
export const BENEFICIARY_ADDRESS = '0xeAcE4A5a0080d60aeCE321949D158bE53D450Bc1' as Address;

export const DEPLOYMENT_TX =
  '0x51ae1e44691aeb2f603f70f1fa5e8cca395f475ffdd68b9fedf1be78aff8c37e' as const;
export const DEPLOY_BLOCK = 12_295_771n;

export const EXPLORERS = {
  etherscan: {
    name: 'Etherscan',
    address: `https://sepolia.etherscan.io/address/${VESTING_ADDRESS.toLowerCase()}#code`,
    tx: (hash: string) => `https://sepolia.etherscan.io/tx/${hash}`,
  },
  blockscout: {
    name: 'Blockscout',
    address: `https://eth-sepolia.blockscout.com/address/${VESTING_ADDRESS.toLowerCase()}`,
    tx: (hash: string) => `https://eth-sepolia.blockscout.com/tx/${hash}`,
  },
  sourcify: {
    name: 'Sourcify',
    address:
      'https://repo.sourcify.dev/contracts/full_match/11155111/0xe1Fd63B137bb4B2Cf7c00E2Aef767C5784F0AD22/',
  },
} as const;

export const RPC_URLS = [
  'https://ethereum-sepolia.rpc.thyme.sh/public',
  'https://ethereum-sepolia-rpc.publicnode.com',
  'https://1rpc.io/sepolia',
] as const;
