import { useMemo } from "react";
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, { FadeInUp } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { BalanceCard } from "@/components/balance-card";
import { useAuth } from "@/contexts/auth-context";
import { useTheme } from "@/contexts/theme-context";

const assets = [
  {
    id: "btc",
    name: "Bitcoin",
    amount: "0.8542 BTC",
    value: "$28,450.00",
    change: "+2.4%",
    color: "#f7931a",
    mark: "₿",
  },
  {
    id: "eth",
    name: "Ethereum",
    amount: "4.256 ETH",
    value: "$12,840.50",
    change: "+1.8%",
    color: "#818cf8",
    mark: "Ξ",
  },
  {
    id: "sol",
    name: "Solana",
    amount: "24.50 SOL",
    value: "$3,920.00",
    change: "-0.6%",
    color: "#c084fc",
    mark: "S",
  },
  {
    id: "usdt",
    name: "Tether",
    amount: "2,500 USDT",
    value: "$2,500.00",
    change: "+0.1%",
    color: "#34d399",
    mark: "₮",
  },
];

const actions = [
  { label: "Send", icon: "↑", color: "#a78bfa" },
  { label: "Receive", icon: "↓", color: "#34d399" },
  { label: "Swap", icon: "⇄", color: "#60a5fa" },
  { label: "Buy", icon: "+", color: "#fbbf24" },
];

export function FinanceDashboard() {
  const { mode, colors, toggleTheme } = useTheme();
  const { isSigningOut, signOut } = useAuth();
  const styles = useMemo(() => createStyles(colors), [colors]);

  async function handleSignOut() {
    try {
      await signOut();
    } catch (error) {
      const message = `You are signed out on this device, but Supabase could not revoke the session: ${
        error.message || "Unknown error"
      }`;

      if (Platform.OS === "web") {
        globalThis.alert(message);
      } else {
        Alert.alert("Sign-out warning", message);
      }
    }
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.header}>
        <View style={styles.profile}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>MZ</Text>
          </View>
          <View>
            <Text style={styles.greeting}>GOOD MORNING</Text>
            <Text style={styles.name}>TestUser</Text>
          </View>
        </View>
        <View style={styles.headerActions}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Log out"
            disabled={isSigningOut}
            onPress={handleSignOut}
            style={({ pressed }) => [
              styles.logoutButton,
              pressed && !isSigningOut && styles.logoutButtonPressed,
              isSigningOut && styles.logoutButtonDisabled,
            ]}
          >
            <Text style={styles.logoutButtonText}>
              {isSigningOut ? "Signing out..." : "Log out"}
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Switch to ${mode === "dark" ? "light" : "dark"} mode`}
            accessibilityHint="Changes the app's color theme"
            onPress={toggleTheme}
            style={styles.themeToggleButton}
          >
            <Text style={styles.themeToggleIcon}>{mode === "dark" ? "☀" : "☾"}</Text>
            <Text style={styles.themeToggleLabel}>Theme</Text>
          </Pressable>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <BalanceCard />

        <View style={styles.actions}>
          {actions.map((action) => (
            <View key={action.label} style={styles.action}>
              <View
                style={[
                  styles.actionIcon,
                  { backgroundColor: `${action.color}20` },
                ]}
              >
                <Text style={[styles.actionGlyph, { color: action.color }]}>
                  {action.icon}
                </Text>
              </View>
              <Text style={styles.actionLabel}>{action.label}</Text>
            </View>
          ))}
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Your Assets</Text>
          <Text style={styles.seeAll}>See All</Text>
        </View>
        <View style={styles.assetList}>
          {assets.map((asset, index) => (
            <Animated.View
              key={asset.id}
              entering={FadeInUp.delay(150 + index * 80).springify()}
            >
              <View style={styles.assetRow}>
                <View
                  style={[
                    styles.assetIcon,
                    { backgroundColor: `${asset.color}20` },
                  ]}
                >
                  <Text style={[styles.assetMark, { color: asset.color }]}>
                    {asset.mark}
                  </Text>
                </View>
                <View style={styles.assetDetails}>
                  <Text style={styles.assetName}>{asset.name}</Text>
                  <Text style={styles.assetAmount}>{asset.amount}</Text>
                </View>
                <View style={styles.assetValue}>
                  <Text style={styles.assetPrice}>{asset.value}</Text>
                  <Text
                    style={[
                      styles.assetChange,
                      {
                        color: asset.change.startsWith("-")
                          ? colors.red
                          : colors.green,
                      },
                    ]}
                  >
                    {asset.change}
                  </Text>
                </View>
              </View>
            </Animated.View>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Market Updates</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.newsList}
        >
          {[1, 2, 3].map((item) => (
            <View key={item} style={styles.newsCard}>
              <View style={styles.newsHeader}>
                <View style={styles.newsBadge}>
                  <Text style={styles.newsBadgeText}>CRYPTO NEWS</Text>
                </View>
                <Text style={styles.newsTime}>2h ago</Text>
              </View>
              <Text style={styles.newsHeadline}>
                Bitcoin surges past $28k following new ETF approval rumors.
              </Text>
            </View>
          ))}
        </ScrollView>
      </ScrollView>
    </SafeAreaView>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 16,
    backgroundColor: colors.background,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  profile: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border,
  },
  avatarText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "700",
  },
  greeting: {
    color: colors.muted,
    fontSize: 10,
    letterSpacing: 1,
    fontWeight: "700",
  },
  name: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "700",
  },
  themeToggleButton: {
    flexDirection: "row",
    minWidth: 86,
    height: 40,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderWidth: 1,
    borderColor: colors.border,
  },
  logoutButton: {
    height: 40,
    paddingHorizontal: 10,
    borderRadius: 20,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border,
  },
  logoutButtonPressed: {
    opacity: 0.8,
  },
  logoutButtonDisabled: {
    opacity: 0.7,
  },
  logoutButtonText: {
    color: colors.text,
    fontSize: 12,
    fontWeight: "600",
  },
  themeToggleIcon: {
    color: colors.text,
    fontSize: 20,
  },
  themeToggleLabel: {
    color: colors.text,
    fontSize: 12,
    fontWeight: "600",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 100,
  },
  actions: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 28,
  },
  action: {
    alignItems: "center",
    gap: 8,
  },
  actionIcon: {
    width: 54,
    height: 54,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  actionGlyph: {
    fontSize: 24,
    fontWeight: "700",
  },
  actionLabel: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: "600",
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 14,
  },
  seeAll: {
    color: colors.subtle,
    fontSize: 13,
    fontWeight: "600",
  },
  assetList: {
    gap: 8,
    marginBottom: 26,
  },
  assetRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    padding: 12,
  },
  assetIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  assetMark: {
    fontSize: 20,
    fontWeight: "700",
  },
  assetDetails: {
    flex: 1,
    gap: 3,
  },
  assetName: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "700",
  },
  assetAmount: {
    color: colors.subtle,
    fontSize: 11,
  },
  assetValue: {
    alignItems: "flex-end",
    gap: 3,
  },
  assetPrice: {
    color: colors.text,
    fontSize: 13,
    fontWeight: "700",
  },
  assetChange: {
    fontSize: 11,
    fontWeight: "600",
  },
  newsList: {
    gap: 12,
    paddingBottom: 8,
  },
  newsCard: {
    width: 256,
    height: 128,
    justifyContent: "space-between",
    padding: 16,
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 16,
  },
  newsHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  newsBadge: {
    alignSelf: "flex-start",
    backgroundColor: "#8b5cf633",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  newsBadgeText: {
    color: colors.purple,
    fontSize: 9,
    fontWeight: "700",
  },
  newsTime: {
    color: colors.subtle,
    fontSize: 11,
  },
  newsHeadline: {
    color: colors.text,
    fontSize: 13,
    fontWeight: "700",
    lineHeight: 19,
  },
  });
}
