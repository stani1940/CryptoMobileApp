import { CRYPTO_ASSETS } from '@/constants/crypto-assets';

const API_BASE_URL = 'https://api.binance.com/api/v3';

export const COIN_PAIRS = CRYPTO_ASSETS.map((asset) => asset.pair);

const CHART_INTERVALS = ['1m', '5m', '15m', '1h', '4h', '1d'];
const usdFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 2,
});

const STREAMS_URL = `wss://stream.binance.com:9443/stream?streams=${COIN_PAIRS.map(
  (pair) => `${pair.toLowerCase()}@ticker`
).join('/')}`;

function parseTickerValues(pair, values) {
  const ticker = {
    symbol: pair.replace(/USDT$/, ''),
    pair,
    price: Number(values.price),
    change24h: Number(values.change24h),
    high24h: Number(values.high24h),
    low24h: Number(values.low24h),
    volume24h: Number(values.volume24h),
  };

  if (
    !Object.values(ticker)
      .filter((value) => typeof value === 'number')
      .every(Number.isFinite)
  ) {
    throw new Error(`Binance returned invalid ticker data for ${pair}.`);
  }

  return ticker;
}

async function fetchJson(url) {
  const response = await fetch(url);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data?.msg || `Binance request failed (${response.status}).`);
  }

  return data;
}

export async function fetchInitialPrices() {
  const symbols = encodeURIComponent(JSON.stringify(COIN_PAIRS));
  const data = await fetchJson(`${API_BASE_URL}/ticker/24hr?symbols=${symbols}`);

  if (!Array.isArray(data)) {
    throw new Error('Binance returned an invalid ticker list.');
  }

  const tickersByPair = new Map(
    data.map((item) => [
      item.symbol,
      parseTickerValues(item.symbol, {
        price: item.lastPrice,
        change24h: item.priceChangePercent,
        high24h: item.highPrice,
        low24h: item.lowPrice,
        volume24h: item.quoteVolume,
      }),
    ])
  );

  return COIN_PAIRS.map((pair) => {
    const ticker = tickersByPair.get(pair);

    if (!ticker) {
      throw new Error(`Binance did not return market data for ${pair}.`);
    }

    return ticker;
  });
}

export function parseTickerMessage(message) {
  const ticker = message?.data ?? message;

  if (!ticker || !COIN_PAIRS.includes(ticker.s)) {
    return null;
  }

  return parseTickerValues(ticker.s, {
    price: ticker.c,
    change24h: ticker.P,
    high24h: ticker.h,
    low24h: ticker.l,
    volume24h: ticker.q,
  });
}

export async function fetchChartData(pair = 'BTCUSDT', interval = '1h', limit = 50) {
  if (!COIN_PAIRS.includes(pair)) {
    throw new Error(`Unsupported Binance market: ${pair}.`);
  }

  if (!CHART_INTERVALS.includes(interval)) {
    throw new Error(`Unsupported chart interval: ${interval}.`);
  }

  if (!Number.isInteger(limit) || limit < 1 || limit > 1000) {
    throw new Error('Chart limit must be between 1 and 1000 candles.');
  }

  const query = new URLSearchParams({ symbol: pair, interval, limit: String(limit) });
  const data = await fetchJson(`${API_BASE_URL}/klines?${query}`);

  if (!Array.isArray(data)) {
    throw new Error(`Binance returned invalid chart data for ${pair}.`);
  }

  return data.map((candle) => {
    const parsedCandle = {
      timestamp: Number(candle[0]),
      open: Number(candle[1]),
      high: Number(candle[2]),
      low: Number(candle[3]),
      close: Number(candle[4]),
    };

    if (!Object.values(parsedCandle).every(Number.isFinite)) {
      throw new Error(`Binance returned an invalid candle for ${pair}.`);
    }

    return parsedCandle;
  });
}

export function formatUsd(value) {
  return Number.isFinite(value) ? usdFormatter.format(value) : '--';
}

export { STREAMS_URL };
