import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useTheme } from "@/contexts/theme-context";
import { formatUsd } from "@/services/crypto-market";

export function BalanceCard({ ticker }) {
  const [priceVisible, setPriceVisible] = useState(true);
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const changeColor = (ticker?.change24h ?? 0) < 0 ? colors.red : colors.green;

  return (
    <Animated.View entering={FadeInDown.delay(200).springify()} style={styles.card}>
      <View style={styles.glow} />
      <View style={styles.content}>
        <View>
          <View style={styles.labelRow}>
            <Text style={styles.label}>Bitcoin · BTC/USDT</Text>
            <View style={[styles.changeBadge, { borderColor: `${changeColor}4d`, backgroundColor: `${changeColor}26` }]}>
              <Text style={[styles.changeText, { color: changeColor }]}>
                {ticker
                  ? `${ticker.change24h > 0 ? "+" : ""}${ticker.change24h.toFixed(2)}%`
                  : "--"}
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={priceVisible ? "Hide price" : "Show price"}
              onPress={() => setPriceVisible((visible) => !visible)}
              hitSlop={8}
              style={styles.visibilityButton}
            >
              <Text style={styles.visibilityText}>
                {priceVisible ? "HIDE" : "SHOW"}
              </Text>
            </Pressable>
          </View>
          <Text style={styles.balance}>
            {priceVisible ? (ticker ? formatUsd(ticker.price) : "Loading...") : "••••••••"}
          </Text>
        </View>

        <View style={styles.footer}>
          <View style={styles.description}>
            <View style={[styles.statusDot, { backgroundColor: changeColor }]} />
            <Text style={styles.caption}>
              {ticker
                ? `24h low ${formatUsd(ticker.low24h)} · high ${formatUsd(ticker.high24h)}`
                : "Live market data"}
            </Text>
          </View>
          <Text style={styles.chartIcon}>{(ticker?.change24h ?? 0) < 0 ? "↘" : "↗"}</Text>
        </View>
      </View>
    </Animated.View>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
  card: {
    height: 180,
    marginTop: 8,
    marginBottom: 24,
    padding: 1,
    overflow: "hidden",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  glow: {
    position: "absolute",
    top: -90,
    right: -48,
    width: 220,
    height: 170,
    borderRadius: 110,
    backgroundColor: "#8b5cf633",
    transform: [{ rotate: "-22deg" }],
  },
  content: {
    flex: 1,
    justifyContent: "space-between",
    padding: 20,
  },
  labelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  label: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: "500",
  },
  changeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#34d3994d",
    backgroundColor: "#34d39926",
  },
  changeText: {
    color: colors.green,
    fontSize: 10,
    fontWeight: "700",
  },
  visibilityButton: {
    marginLeft: "auto",
    paddingVertical: 4,
  },
  visibilityText: {
    color: colors.subtle,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.6,
  },
  balance: {
    marginTop: 6,
    color: colors.text,
    fontSize: 32,
    fontWeight: "700",
    letterSpacing: -0.5,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  description: {
    flex: 1,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },
  statusDot: {
    width: 8,
    height: 8,
    marginTop: 5,
    borderRadius: 4,
    backgroundColor: "#10b981",
  },
  caption: {
    flex: 1,
    color: colors.muted,
    fontSize: 11,
    lineHeight: 17,
  },
  chartIcon: {
    marginLeft: 8,
    color: colors.purple,
    fontSize: 24,
    fontWeight: "600",
  },
  });
}
