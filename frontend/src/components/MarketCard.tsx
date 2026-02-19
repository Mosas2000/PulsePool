import { useState } from 'react';
import { useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { parseEther, formatUnits } from 'viem';
import { CONTRACTS } from '../contracts/addresses';
import { MARKET_MANAGER_ABI } from '../contracts/abis';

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

interface MarketCardProps {
  market: Market;
}

const ASSET_NAMES = ['BTC', 'ETH', 'USDC'];

export function MarketCard({ market }: MarketCardProps) {
  const [betAmount, setBetAmount] = useState('0.01');
  const [selectedOutcome, setSelectedOutcome] = useState<0 | 1>(0);

  const { data: hash, writeContract, isPending } = useWriteContract();

  const { isLoading: isConfirming } = useWaitForTransactionReceipt({ hash });

  const totalPool = market.upPool + market.downPool;
  const upPercentage = totalPool > 0n ? Number((market.upPool * 100n) / totalPool) : 50;
  const downPercentage = 100 - upPercentage;

  const timeRemaining = Number(market.endTime) - Math.floor(Date.now() / 1000);
  const isActive = timeRemaining > 0 && !market.settled;

  const handleBet = () => {
    writeContract({
      address: CONTRACTS.MarketManager as `0x${string}`,
      abi: MARKET_MANAGER_ABI,
      functionName: 'placeBet',
      args: [market.id, selectedOutcome],
      value: parseEther(betAmount),
    });
  };

  return (
    <div className="market-card">
      <div className="market-header">
        <h3>{ASSET_NAMES[market.asset]} Price Prediction</h3>
        <span className={`status ${isActive ? 'active' : 'ended'}`}>
          {isActive ? `${timeRemaining}s remaining` : 'Ended'}
        </span>
      </div>

      <div className="price-info">
        <span>Start Price: ${formatUnits(market.startPrice, 8)}</span>
      </div>

      <div className="pools">
        <div className="pool up">
          <div className="pool-header">
            <span>UP</span>
            <span>{upPercentage.toFixed(1)}%</span>
          </div>
          <div className="pool-amount">
            {formatUnits(market.upPool, 18)} STT
          </div>
        </div>

        <div className="pool down">
          <div className="pool-header">
            <span>DOWN</span>
            <span>{downPercentage.toFixed(1)}%</span>
          </div>
          <div className="pool-amount">
            {formatUnits(market.downPool, 18)} STT
          </div>
        </div>
      </div>

      {isActive && (
        <div className="bet-section">
          <div className="outcome-selector">
            <button
              className={selectedOutcome === 0 ? 'selected' : ''}
              onClick={() => setSelectedOutcome(0)}
            >
              UP
            </button>
            <button
              className={selectedOutcome === 1 ? 'selected' : ''}
              onClick={() => setSelectedOutcome(1)}
            >
              DOWN
            </button>
          </div>

          <input
            type="number"
            value={betAmount}
            onChange={(e) => setBetAmount(e.target.value)}
            step="0.01"
            min="0.01"
            placeholder="Bet amount (STT)"
          />

          <button
            onClick={handleBet}
            disabled={isPending || isConfirming}
            className="bet-button"
          >
            {isPending || isConfirming ? 'Processing...' : 'Place Bet'}
          </button>
        </div>
      )}

      {market.settled && (
        <div className="outcome">
          Result: {market.outcome === 0 ? 'UP' : market.outcome === 1 ? 'DOWN' : 'TIE'}
        </div>
      )}
    </div>
  );
}
