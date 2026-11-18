import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

const chartHeights = [30, 42, 36, 54, 46, 68, 57, 78, 64, 88, 74, 100];

export function BalanceCard() {
  const [balanceVisible, setBalanceVisible] = useState(true);

  return (
    <Animated.View entering={FadeInDown.delay(200).springify()} style={styles.card}>
      <View style={styles.glow} />
      <View style={styles.content}>
        <View>
          <View style={styles.labelRow}>
            <Text style={styles.label}>Total Balance</Text>
            <View style={styles.changeBadge}>
              <Text style={styles.changeText}>+5.2%</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={balanceVisible ? "Hide balance" : "Show balance"}
              onPress={() => setBalanceVisible((visible) => !visible)}
              hitSlop={8}
              style={styles.visibilityButton}
            >
              <Text style={styles.visibilityText}>
                {balanceVisible ? "HIDE" : "SHOW"}
              </Text>
            </Pressable>
          </View>
          <Text style={styles.balance}>
            {balanceVisible ? "$42,593.00" : "••••••••"}
          </Text>
        </View>

        <View style={styles.chart} accessibilityElementsHidden>
          {chartHeights.map((height, index) => (
            <View
              key={index}
              style={[styles.chartBar, { height: `${height}%` }]}
            />
          ))}
        </View>

        <View style={styles.footer}>
          <View style={styles.description}>
            <View style={styles.statusDot} />
            <Text style={styles.caption}>
              Your portfolio is up by $2,105 today.{"\n"}Great work!
            </Text>
          </View>
          <Text style={styles.chartIcon}>↗</Text>
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    height: 220,
    marginTop: 8,
    marginBottom: 24,
    padding: 1,
    overflow: "hidden",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#3f3f46",
    backgroundColor: "#18181b",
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
    color: "#a1a1aa",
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
    color: "#34d399",
    fontSize: 10,
    fontWeight: "700",
  },
  visibilityButton: {
    marginLeft: "auto",
    paddingVertical: 4,
  },
  visibilityText: {
    color: "#71717a",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.6,
  },
  balance: {
    marginTop: 6,
    color: "#ffffff",
    fontSize: 32,
    fontWeight: "700",
    letterSpacing: -0.5,
  },
  chart: {
    position: "absolute",
    left: 20,
    right: 20,
    bottom: 60,
    height: 56,
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 5,
    opacity: 0.42,
  },
  chartBar: {
    flex: 1,
    borderTopLeftRadius: 3,
    borderTopRightRadius: 3,
    backgroundColor: "#8b5cf6",
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  description: {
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
    color: "#a1a1aa",
    fontSize: 11,
    lineHeight: 17,
  },
  chartIcon: {
    color: "#a78bfa",
    fontSize: 24,
    fontWeight: "600",
  },
});
