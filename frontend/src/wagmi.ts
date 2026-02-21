import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { defineChain } from 'viem';

export const somniaTestnet = defineChain({
  id: 50312,
  name: 'Somnia Testnet',
  nativeCurrency: {
    decimals: 18,
    name: 'STT',
    symbol: 'STT',
  },
  rpcUrls: {
    default: { http: ['https://dream-rpc.somnia.network'] },
  },
  blockExplorers: {
    default: { name: 'Explorer', url: 'https://somnia-testnet.explorer.caldera.xyz' },
  },
});

export const config = getDefaultConfig({
  appName: 'PulsePool',
  projectId: 'd7c525b708d662543689b4bcfff1b02a',
  chains: [somniaTestnet],
  ssr: false,
});
