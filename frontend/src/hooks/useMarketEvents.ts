import { useEffect, useState } from 'react';
import { initSDK, MARKET_SCHEMA } from '../lib/streams';

interface MarketEvent {
  marketId: bigint;
  asset: number;
  startPrice: bigint;
  startTime: bigint;
  endTime: bigint;
  eventType: number;
}

export function useMarketEvents() {
  const [events, setEvents] = useState<MarketEvent[]>([]);

  useEffect(() => {
    let isSubscribed = true;

    async function subscribe() {
      try {
        const sdk = await initSDK();
        if (!sdk) {
          console.warn('SDK not initialized, skipping market event subscription');
          return;
        }

        const schemaId = await sdk.streams.computeSchemaId(MARKET_SCHEMA);

        const checkForUpdates = async () => {
          if (!isSubscribed) return;

          try {
            const data = await sdk.streams.getAllPublisherDataForSchema(schemaId);
            if (data && data.length > 0) {
              const decoded = data.map((item: any) => ({
                marketId: item.marketId as bigint,
                asset: item.asset as number,
                startPrice: item.startPrice as bigint,
                startTime: item.startTime as bigint,
                endTime: item.endTime as bigint,
                eventType: item.eventType as number,
              }));
              setEvents(decoded);
            }
          } catch (err) {
            console.error('Failed to fetch market events:', err);
          }
        };

        await checkForUpdates();

        const interval = setInterval(checkForUpdates, 3000);

        return () => {
          clearInterval(interval);
        };
      } catch (error) {
        console.error('Subscription error:', error);
      }
    }

    subscribe();

    return () => {
      isSubscribed = false;
    };
  }, []);

  return events;
}
