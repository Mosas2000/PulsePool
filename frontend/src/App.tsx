import { useEffect, useState, useCallback } from 'react';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { useAccount, useReadContract, useWatchContractEvent, useWriteContract } from 'wagmi';
import { MarketCard } from './components/MarketCard';
import { CONTRACTS } from './contracts/addresses';
import { MARKET_MANAGER_ABI } from './contracts/abis';
import { publicClient } from './lib/streams';
import './App.css';

interface Market {
  id: bigint;
  asset: number;
  startPrice: bigint;
  startTime: bigint;
  endTime: bigint;
  upPool: bigint;
  downPool: bigint;
  outcome: number;
  settled: boolean;
}

function App() {
  const { isConnected } = useAccount();
  const [activeMarkets, setActiveMarkets] = useState<Market[]>([]);
  const [marketIds, setMarketIds] = useState<bigint[]>([]);

  // Read market counter to know how many markets exist
  const { data: marketCounter } = useReadContract({
    address: CONTRACTS.MarketManager as `0x${string}`,
    abi: MARKET_MANAGER_ABI,
    functionName: 'marketCounter',
  });

  // Watch for new market creation events
  useWatchContractEvent({
    address: CONTRACTS.MarketManager as `0x${string}`,
    abi: MARKET_MANAGER_ABI,
    eventName: 'MarketCreated',
    onLogs(logs) {
      const newMarketId = (logs[0] as any).args.marketId;
      if (newMarketId !== undefined) {
        setMarketIds(prev => {
          if (prev.includes(newMarketId)) return prev;
          return [...prev, newMarketId];
        });
      }
    },
  });

  // Initialize market IDs from counter
  useEffect(() => {
    if (marketCounter !== undefined) {
      const count = Number(marketCounter);
      const ids: bigint[] = [];
      for (let i = 0; i < count; i++) {
        ids.push(BigInt(i));
      }
      setMarketIds(ids);
    }
  }, [marketCounter]);

  // Fetch market data for all IDs
  const fetchMarkets = useCallback(async () => {
    if (marketIds.length === 0) return;

    try {
      const markets: Market[] = [];

      for (const id of marketIds) {
        try {
          const result = await publicClient.readContract({
            address: CONTRACTS.MarketManager as `0x${string}`,
            abi: MARKET_MANAGER_ABI,
            functionName: 'getMarket',
            args: [id],
          });

          if (result) {
            const m = result as any;
            markets.push({
              id: m.id,
              asset: Number(m.asset),
              startPrice: m.startPrice,
              startTime: m.startTime,
              endTime: m.endTime,
              upPool: m.upPool,
              downPool: m.downPool,
              outcome: Number(m.outcome),
              settled: m.settled,
            });
          }
        } catch (err) {
          console.error('Failed to fetch market:', id, err);
        }
      }

      setActiveMarkets(markets);
    } catch (err) {
      console.error('Failed to fetch markets:', err);
    }
  }, [marketIds]);

  useEffect(() => {
    fetchMarkets();
    const interval = setInterval(fetchMarkets, 5000);
    return () => clearInterval(interval);
  }, [fetchMarkets]);

  // Create market handler
  const { writeContract: createMarketTx, isPending: isCreating } = useWriteContract();

  const handleCreateMarket = (asset: number) => {
    createMarketTx({
      address: CONTRACTS.MarketManager as `0x${string}`,
      abi: MARKET_MANAGER_ABI,
      functionName: 'createMarket',
      args: [asset, BigInt(60)], // 60 second market
    });
  };

  return (
    <div className="app">
      <header>
        <h1>PulsePool</h1>
        <ConnectButton />
      </header>

      {isConnected ? (
        <main>
          <div className="create-market-section">
            <h2>Create Market</h2>
            <div className="create-buttons">
              <button onClick={() => handleCreateMarket(0)} disabled={isCreating}>
                BTC Market
              </button>
              <button onClick={() => handleCreateMarket(1)} disabled={isCreating}>
                ETH Market
              </button>
              <button onClick={() => handleCreateMarket(2)} disabled={isCreating}>
                USDC Market
              </button>
            </div>
          </div>

          <div className="markets-grid">
            {activeMarkets.map(market => (
              <MarketCard key={market.id.toString()} market={market} />
            ))}
          </div>

          {activeMarkets.length === 0 && (
            <div className="empty-state">
              <p>No active markets. Create one above to get started!</p>
            </div>
          )}
        </main>
      ) : (
        <div className="connect-prompt">
          <h2>Connect your wallet to start trading</h2>
        </div>
      )}
    </div>
  );
}

export default App;
