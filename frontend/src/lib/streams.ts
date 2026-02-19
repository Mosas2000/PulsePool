import { createPublicClient, createWalletClient, http } from 'viem';
import { somniaTestnet } from '../wagmi';

const publicClient = createPublicClient({
  chain: somniaTestnet,
  transport: http(),
});

// Note: For production, use a proper key management solution
// The publisher private key is used to publish market events to Data Streams
// In a production environment, this would be handled by a backend service
let sdk: any = null;
let MARKET_SCHEMA = 'uint256 marketId, uint8 asset, int256 startPrice, uint256 startTime, uint256 endTime, uint8 eventType';

async function initSDK() {
  try {
    const { SDK } = await import('@somnia-chain/streams');
    const { privateKeyToAccount } = await import('viem/accounts');

    const account = privateKeyToAccount(
      (import.meta.env.VITE_PUBLISHER_PRIVATE_KEY || '0x0000000000000000000000000000000000000000000000000000000000000001') as `0x${string}`
    );

    const walletClient = createWalletClient({
      account,
      chain: somniaTestnet,
      transport: http(),
    });

    sdk = new SDK({
      public: publicClient,
      wallet: walletClient,
    });

    return sdk;
  } catch (error) {
    console.warn('Somnia Data Streams SDK not available:', error);
    return null;
  }
}

export { sdk, initSDK, MARKET_SCHEMA, publicClient };
