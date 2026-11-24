import { useEffect, useState } from 'react';

import {
  fetchInitialPrices,
  parseTickerMessage,
  STREAMS_URL,
} from '@/services/crypto-market';

function updateTicker(prices, nextTicker) {
  const hasTicker = prices.some((ticker) => ticker.pair === nextTicker.pair);

  if (!hasTicker) {
    return [...prices, nextTicker];
  }

  return prices.map((ticker) =>
    ticker.pair === nextTicker.pair ? nextTicker : ticker
  );
}

export function useCryptoMarket() {
  const [prices, setPrices] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [connectionStatus, setConnectionStatus] = useState('connecting');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    let active = true;
    let socket;
    let reconnectTimer;
    let reconnectAttempts = 0;

    function scheduleReconnect() {
      if (!active || reconnectTimer) {
        return;
      }

      setConnectionStatus('reconnecting');
      const delay = Math.min(1000 * 2 ** reconnectAttempts, 30000);
      reconnectAttempts = Math.min(reconnectAttempts + 1, 5);
      reconnectTimer = setTimeout(() => {
        reconnectTimer = null;
        connect();
      }, delay);
    }

    function connect() {
      if (!active) {
        return;
      }

      setConnectionStatus('connecting');

      try {
        socket = new WebSocket(STREAMS_URL);
      } catch (error) {
        setErrorMessage(error.message || 'Unable to open the Binance live stream.');
        scheduleReconnect();
        return;
      }

      socket.onopen = () => {
        if (active) {
          reconnectAttempts = 0;
          setConnectionStatus('live');
        }
      };

      socket.onmessage = (event) => {
        if (!active) {
          return;
        }

        try {
          const ticker = parseTickerMessage(JSON.parse(event.data));

          if (ticker) {
            setPrices((currentPrices) => updateTicker(currentPrices, ticker));
            setErrorMessage('');
          }
        } catch (error) {
          setErrorMessage(error.message || 'Unable to read a Binance price update.');
        }
      };

      socket.onerror = () => {
        if (active) {
          setErrorMessage('Live price connection interrupted. Reconnecting...');
          scheduleReconnect();
        }
      };

      socket.onclose = () => {
        scheduleReconnect();
      };
    }

    fetchInitialPrices()
      .then((initialPrices) => {
        if (active) {
          setPrices(initialPrices);
          setIsLoading(false);
          setErrorMessage('');
          connect();
        }
      })
      .catch((error) => {
        if (active) {
          setIsLoading(false);
          setErrorMessage(error.message || 'Unable to load Binance prices.');
          connect();
        }
      });

    return () => {
      active = false;
      if (reconnectTimer) {
        clearTimeout(reconnectTimer);
      }
      socket?.close();
    };
  }, []);

  return { prices, isLoading, connectionStatus, errorMessage };
}
