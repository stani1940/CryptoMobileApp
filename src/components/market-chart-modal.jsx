import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/contexts/theme-context';
import { fetchChartData, formatUsd } from '@/services/crypto-market';

const intervals = ['1m', '5m', '15m', '1h', '4h', '1d'];
const chartHeight = 200;
const candleWidth = 14;

export function MarketChartModal({ asset, ticker, visible, onClose }) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [interval, setInterval] = useState('1h');
  const [chartResult, setChartResult] = useState(null);
  const pair = asset?.pair;
  const chartKey = `${pair ?? ''}:${interval}`;
  const hasChartResult = chartResult?.key === chartKey;
  const candles = hasChartResult ? chartResult.candles : [];
  const isLoading = visible && Boolean(pair) && !hasChartResult;
  const errorMessage = hasChartResult ? chartResult.error : '';

  useEffect(() => {
    if (!visible || !pair) {
      return undefined;
    }

    let active = true;

    fetchChartData(pair, interval)
      .then((data) => {
        if (active) {
          setChartResult({ key: chartKey, candles: data, error: '' });
        }
      })
      .catch((error) => {
        if (active) {
          setChartResult({
            key: chartKey,
            candles: [],
            error: error.message || 'Unable to load chart data.',
          });
        }
      });

    return () => {
      active = false;
    };
  }, [chartKey, interval, pair, visible]);

  return (
    <Modal
      animationType="slide"
      onRequestClose={onClose}
      visible={visible}
    >
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>{asset?.name ?? 'Market chart'}</Text>
            <Text style={styles.pair}>{asset?.pair}</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close chart"
            onPress={onClose}
            style={styles.closeButton}
          >
            <Text style={styles.closeButtonText}>Close</Text>
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.priceSummary}>
            <Text style={styles.currentPrice}>
              {ticker ? formatUsd(ticker.price) : '--'}
            </Text>
            {ticker ? (
              <Text
                style={[
                  styles.change,
                  { color: ticker.change24h < 0 ? colors.red : colors.green },
                ]}
              >
                {ticker.change24h > 0 ? '+' : ''}
                {ticker.change24h.toFixed(2)}% (24h)
              </Text>
            ) : null}
          </View>

          <View style={styles.intervalPicker}>
            {intervals.map((option) => (
              <Pressable
                key={option}
                accessibilityRole="button"
                accessibilityState={{ selected: interval === option }}
                onPress={() => setInterval(option)}
                style={[
                  styles.intervalButton,
                  interval === option && styles.activeIntervalButton,
                ]}
              >
                <Text
                  style={[
                    styles.intervalText,
                    interval === option && styles.activeIntervalText,
                  ]}
                >
                  {option}
                </Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.chartCard}>
            {isLoading ? (
              <ActivityIndicator color={colors.purple} />
            ) : errorMessage ? (
              <Text accessibilityRole="alert" style={styles.error}>
                {errorMessage}
              </Text>
            ) : candles.length ? (
              <View style={styles.chartContent}>
                <View style={styles.chartBounds}>
                  <Text style={styles.chartBoundLabel}>
                    {formatUsd(Math.max(...candles.map((candle) => candle.high)))}
                  </Text>
                  <Text style={styles.chartBoundLabel}>
                    {formatUsd(Math.min(...candles.map((candle) => candle.low)))}
                  </Text>
                </View>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={[
                    styles.chartScrollContent,
                    { width: candles.length * candleWidth },
                  ]}
                >
                  <CandleChart candles={candles} colors={colors} styles={styles} />
                </ScrollView>
              </View>
            ) : (
              <Text style={styles.emptyChart}>No chart data available.</Text>
            )}
          </View>

          {candles.length ? (
            <View style={styles.timeRange}>
              <Text style={styles.timeLabel}>
                {new Date(candles[0].timestamp).toLocaleString()}
              </Text>
              <Text style={styles.timeLabel}>
                {new Date(candles[candles.length - 1].timestamp).toLocaleString()}
              </Text>
            </View>
          ) : null}

          {ticker ? (
            <View style={styles.marketStats}>
              <MarketStat
                label="24h high"
                value={formatUsd(ticker.high24h)}
                styles={styles}
              />
              <MarketStat
                label="24h low"
                value={formatUsd(ticker.low24h)}
                styles={styles}
              />
              <MarketStat
                label="24h volume"
                value={`${formatUsd(ticker.volume24h)} USDT`}
                styles={styles}
              />
            </View>
          ) : null}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

function CandleChart({ candles, colors, styles }) {
  const prices = candles.flatMap((candle) => [candle.high, candle.low]);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const priceRange = maxPrice - minPrice || maxPrice * 0.001 || 1;
  const positionForPrice = (price) =>
    ((price - minPrice) / priceRange) * chartHeight;

  return (
    <View style={[styles.chartPlot, { width: candles.length * candleWidth }]}>
      {candles.map((candle) => {
        const isUp = candle.close >= candle.open;
        const candleColor = isUp ? colors.green : colors.red;

        return (
          <View key={candle.timestamp} style={styles.candleColumn}>
            <View
              style={[
                styles.wick,
                {
                  backgroundColor: candleColor,
                  bottom: positionForPrice(candle.low),
                  height: Math.max(
                    positionForPrice(candle.high) - positionForPrice(candle.low),
                    1
                  ),
                },
              ]}
            />
            <View
              style={[
                styles.candleBody,
                {
                  backgroundColor: candleColor,
                  bottom: positionForPrice(Math.min(candle.open, candle.close)),
                  height: Math.max(
                    (Math.abs(candle.close - candle.open) / priceRange) *
                      chartHeight,
                    2
                  ),
                },
              ]}
            />
          </View>
        );
      })}
    </View>
  );
}

function MarketStat({ label, value, styles }) {
  return (
    <View style={styles.marketStat}>
      <Text style={styles.marketStatLabel}>{label}</Text>
      <Text style={styles.marketStatValue}>{value}</Text>
    </View>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      alignItems: 'center',
      borderBottomColor: colors.border,
      borderBottomWidth: 1,
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingHorizontal: 20,
      paddingVertical: 16,
    },
    title: {
      color: colors.text,
      fontSize: 20,
      fontWeight: '700',
    },
    pair: {
      color: colors.muted,
      fontSize: 13,
      marginTop: 2,
    },
    closeButton: {
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderRadius: 18,
      borderWidth: 1,
      paddingHorizontal: 14,
      paddingVertical: 8,
    },
    closeButtonText: {
      color: colors.text,
      fontSize: 13,
      fontWeight: '600',
    },
    content: {
      padding: 20,
      paddingBottom: 36,
    },
    priceSummary: {
      alignItems: 'center',
      marginBottom: 20,
    },
    currentPrice: {
      color: colors.text,
      fontSize: 30,
      fontWeight: '700',
    },
    change: {
      fontSize: 14,
      fontWeight: '600',
      marginTop: 4,
    },
    intervalPicker: {
      flexDirection: 'row',
      gap: 6,
      justifyContent: 'space-between',
      marginBottom: 12,
    },
    intervalButton: {
      alignItems: 'center',
      borderColor: colors.border,
      borderRadius: 10,
      borderWidth: 1,
      flex: 1,
      justifyContent: 'center',
      minHeight: 36,
    },
    activeIntervalButton: {
      backgroundColor: colors.purple,
      borderColor: colors.purple,
    },
    intervalText: {
      color: colors.muted,
      fontSize: 12,
      fontWeight: '600',
    },
    activeIntervalText: {
      color: '#FFFFFF',
    },
    chartCard: {
      alignItems: 'center',
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderRadius: 16,
      borderWidth: 1,
      justifyContent: 'center',
      minHeight: chartHeight + 32,
      overflow: 'hidden',
      paddingVertical: 16,
    },
    chartContent: {
      flexDirection: 'row',
      width: '100%',
    },
    chartBounds: {
      height: chartHeight,
      justifyContent: 'space-between',
      paddingLeft: 12,
      paddingRight: 8,
    },
    chartBoundLabel: {
      color: colors.subtle,
      fontSize: 10,
    },
    chartScrollContent: {
      height: chartHeight,
    },
    chartPlot: {
      alignItems: 'stretch',
      flexDirection: 'row',
      height: chartHeight,
    },
    candleColumn: {
      alignItems: 'center',
      height: chartHeight,
      position: 'relative',
      width: candleWidth,
    },
    wick: {
      position: 'absolute',
      width: 2,
    },
    candleBody: {
      borderRadius: 2,
      position: 'absolute',
      width: 8,
    },
    emptyChart: {
      color: colors.muted,
      fontSize: 14,
    },
    error: {
      color: colors.red,
      fontSize: 14,
      paddingHorizontal: 16,
      textAlign: 'center',
    },
    timeRange: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: 8,
    },
    timeLabel: {
      color: colors.subtle,
      fontSize: 10,
    },
    marketStats: {
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderRadius: 14,
      borderWidth: 1,
      gap: 16,
      marginTop: 24,
      padding: 16,
    },
    marketStat: {
      alignItems: 'center',
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    marketStatLabel: {
      color: colors.muted,
      fontSize: 13,
    },
    marketStatValue: {
      color: colors.text,
      fontSize: 13,
      fontWeight: '600',
    },
  });
}
