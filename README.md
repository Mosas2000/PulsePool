# PulsePool

Real-time prediction markets powered by Somnia Data Streams.

## Features

- Live crypto price prediction markets (BTC, ETH, USDC)
- 60-second betting windows
- Instant settlement using Chainlink oracles
- Real-time updates via Somnia Data Streams
- Wallet integration with RainbowKit

## Tech Stack

- Smart Contracts: Solidity 0.8.28 + Hardhat
- Frontend: Vite + React + TypeScript
- Wallet: RainbowKit + Wagmi
- Oracle: Protofire Chainlink Price Feeds
- Reactivity: Somnia Data Streams SDK

## Deployed Contracts

- PriceOracle: [address]
- MarketManager: [address]

## Setup

### Prerequisites

- Node.js 18+
- MetaMask or compatible wallet
- Somnia Testnet STT tokens

### Installation

```bash
# Frontend
cd frontend
npm install
npm run dev

# Contracts
cd contracts
npm install
```

### Contract Deployment

```bash
cd contracts
npx hardhat run scripts/deploy.ts --network somniaTestnet
```

## How It Works

1. Markets are created with 60-second duration
2. Users bet on whether price will go UP or DOWN
3. Chainlink oracle provides price at market end
4. Winners receive proportional share of total pool
5. Somnia Data Streams enable real-time market updates

## Architecture

### Smart Contracts

- **PriceOracle**: Integrates Chainlink price feeds for BTC, ETH, and USDC
- **MarketManager**: Handles market creation, betting, settlement, and payouts

### Frontend

- **MarketCard**: Displays individual market with betting UI
- **useMarketEvents**: Subscribes to Data Streams for live updates
- **App**: Main application logic with market creation and display

## Somnia Reactivity Usage

PulsePool uses Somnia Data Streams SDK to:

- Publish market creation events
- Subscribe to real-time market updates
- Enable instant UI updates without polling

```typescript
const sdk = new SDK({ public: publicClient, wallet: walletClient });
const schemaId = await sdk.streams.computeSchemaId(MARKET_SCHEMA);
await sdk.streams.getAllPublisherDataForSchema(schemaId);
```

## Network

- **Chain**: Somnia Testnet (Chain ID: 50312)
- **RPC**: https://dream-rpc.somnia.network
- **Explorer**: https://somnia-testnet.explorer.caldera.xyz

## Future Enhancements

- Football match simulation markets
- Multi-asset support
- Liquidity pools
- Mobile app

## License

MIT
