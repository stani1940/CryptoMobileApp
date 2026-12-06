import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import Animated, { FadeInUp } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { BalanceCard } from "@/components/balance-card";
import { CRYPTO_ASSETS } from "@/constants/crypto-assets";
import { useAuth } from "@/contexts/auth-context";
import { useTheme } from "@/contexts/theme-context";
import { useCryptoMarket } from "@/hooks/use-crypto-market";
import { AddCryptoScreen } from "@/screens/AddCryptoScreen";
import { BuyCryptoScreen } from "@/screens/BuyCryptoScreen";
import { formatUsd } from "@/services/crypto-market";
import {
  addUserCryptoAsset,
  fetchUserCryptoAssets,
  removeUserCryptoAsset,
} from "@/services/user-crypto-assets";
import {
  fetchVirtualPortfolio,
  simulateCryptoPurchase,
  STARTING_VIRTUAL_BALANCE_CENTS,
} from "@/services/virtual-portfolio";

const actions = [
  { label: "Buy", icon: "+", color: "#fbbf24" },
  { label: "Send", icon: "↑", color: "#a78bfa" },
  { label: "Receive", icon: "↓", color: "#34d399" },
  { label: "Swap", icon: "⇄", color: "#60a5fa" },
];

const DEFAULT_ASSET_PAIRS = CRYPTO_ASSETS.slice(0, 5).map((asset) => asset.pair);
const DEFAULT_VIRTUAL_PORTFOLIO = {
  balanceCents: STARTING_VIRTUAL_BALANCE_CENTS,
  holdings: {},
};

export function FinanceDashboard() {
  const { mode, colors, toggleTheme } = useTheme();
  const { isSigningOut, profileImageUri, session, signOut } = useAuth();
  const navigation = useNavigation();
  const { prices, isLoading, connectionStatus, errorMessage } = useCryptoMarket();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const accessToken = session?.access_token;
  const user = session?.user;
  const userId = user?.id;
  const userDisplayName = [
    user?.user_metadata?.full_name,
    user?.user_metadata?.name,
    user?.email,
  ].find((value) => typeof value === "string" && value.trim())?.trim() || "Account";
  const avatarInitials = userDisplayName
    .split("@", 1)[0]
    .split(/[\s._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("") || "?";
  const priceByPair = useMemo(
    () => new Map(prices.map((ticker) => [ticker.pair, ticker])),
    [prices]
  );
  const [assetPreferences, setAssetPreferences] = useState(null);
  const [portfolioState, setPortfolioState] = useState(null);
  const [isAddCryptoVisible, setIsAddCryptoVisible] = useState(false);
  const [isBuyCryptoVisible, setIsBuyCryptoVisible] = useState(false);
  const [removingAssetPair, setRemovingAssetPair] = useState(null);
  const preferencesBelongToUser = assetPreferences?.userId === userId;
  const selectedAssetPairs = preferencesBelongToUser
    ? assetPreferences.pairs
    : DEFAULT_ASSET_PAIRS;
  const assetPreferencesError = preferencesBelongToUser
    ? assetPreferences.error
    : "";
  const isLoadingAssetPreferences = Boolean(
    accessToken && userId && !preferencesBelongToUser
  );
  const portfolioBelongsToUser = portfolioState?.userId === userId;
  const virtualPortfolio = portfolioBelongsToUser
    ? portfolioState.portfolio
    : DEFAULT_VIRTUAL_PORTFOLIO;
  const virtualPortfolioError = portfolioBelongsToUser
    ? portfolioState.error
    : "";
  const isLoadingVirtualPortfolio = Boolean(
    accessToken && userId && !portfolioBelongsToUser
  );
  const assets = useMemo(
    () => CRYPTO_ASSETS.filter((asset) => selectedAssetPairs.includes(asset.pair)),
    [selectedAssetPairs]
  );
  useEffect(() => {
    let active = true;

    if (!accessToken || !userId) {
      return undefined;
    }

    fetchUserCryptoAssets(accessToken, userId)
      .then((savedPairs) => {
        if (!active) {
          return;
        }

        const supportedPairs = new Set(CRYPTO_ASSETS.map((asset) => asset.pair));
        setAssetPreferences({
          userId,
          pairs: savedPairs.filter((pair) => supportedPairs.has(pair)),
          error: "",
        });
      })
      .catch((error) => {
        if (active) {
          setAssetPreferences({
            userId,
            pairs: DEFAULT_ASSET_PAIRS,
            error:
              error.message || "Unable to load saved dashboard currencies.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [accessToken, userId]);

  useEffect(() => {
    let active = true;

    if (!accessToken || !userId) {
      return undefined;
    }

    fetchVirtualPortfolio(accessToken, userId)
      .then((portfolio) => {
        if (active) {
          setPortfolioState({ userId, portfolio, error: "" });
        }
      })
      .catch((error) => {
        if (active) {
          setPortfolioState({
            userId,
            portfolio: DEFAULT_VIRTUAL_PORTFOLIO,
            error: error.message || "Unable to load your simulated portfolio.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [accessToken, userId]);

  async function handleAddAsset(pair) {
    if (selectedAssetPairs.includes(pair)) {
      return;
    }

    try {
      const pairs = await addUserCryptoAsset(accessToken, userId, pair);
      setAssetPreferences({ userId, pairs, error: "" });
    } catch (error) {
      setAssetPreferences((currentPreferences) => ({
        userId,
        pairs:
          currentPreferences?.userId === userId
            ? currentPreferences.pairs
            : DEFAULT_ASSET_PAIRS,
        error: error.message || "Unable to save this dashboard currency.",
      }));
      throw error;
    }
  }

  async function handleRemoveAsset(pair) {
    if (!selectedAssetPairs.includes(pair)) {
      return;
    }

    setRemovingAssetPair(pair);
    try {
      const pairs = await removeUserCryptoAsset(accessToken, userId, pair);
      setAssetPreferences({ userId, pairs, error: "" });
    } catch (error) {
      setAssetPreferences((currentPreferences) => ({
        userId,
        pairs:
          currentPreferences?.userId === userId
            ? currentPreferences.pairs
            : DEFAULT_ASSET_PAIRS,
        error: error.message || "Unable to remove this dashboard currency.",
      }));
      throw error;
    } finally {
      setRemovingAssetPair(null);
    }
  }

  function requestRemoveAsset(asset) {
    const removeAsset = () => {
      handleRemoveAsset(asset.pair).catch((error) => {
        const message =
          error.message || "Unable to remove this dashboard currency.";
        if (Platform.OS === "web") {
          globalThis.alert(message);
        } else {
          Alert.alert("Unable to remove cryptocurrency", message);
        }
      });
    };
    const confirmationMessage = `Remove ${asset.name} from your dashboard?`;

    if (Platform.OS === "web") {
      if (globalThis.confirm(confirmationMessage)) {
        removeAsset();
      }
      return;
    }

    Alert.alert("Remove cryptocurrency?", confirmationMessage, [
      { text: "Cancel", style: "cancel" },
      { text: "Remove", style: "destructive", onPress: removeAsset },
    ]);
  }

  async function handleBuyAsset(pair, amountCents) {
    const ticker = priceByPair.get(pair);

    if (!ticker || !Number.isFinite(ticker.price) || ticker.price <= 0) {
      throw new Error("A live price is not available for this cryptocurrency.");
    }

    if (!Number.isInteger(amountCents) || amountCents < 100) {
      throw new Error("The minimum simulated purchase is $1.00.");
    }

    if (amountCents > virtualPortfolio.balanceCents) {
      throw new Error("There is not enough virtual cash for this purchase.");
    }

    try {
      const purchase = await simulateCryptoPurchase(
        accessToken,
        pair,
        amountCents,
        ticker.price
      );
      setPortfolioState({
        userId,
        portfolio: {
          balanceCents: purchase.balanceCents,
          holdings: purchase.holdings,
        },
        error: "",
      });
      return purchase;
    } catch (error) {
      setPortfolioState((currentState) => ({
        userId,
        portfolio:
          currentState?.userId === userId
            ? currentState.portfolio
            : DEFAULT_VIRTUAL_PORTFOLIO,
        error: error.message || "Unable to save this simulated purchase.",
      }));
      throw error;
    }
  }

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

  if (isAddCryptoVisible) {
    return (
      <AddCryptoScreen
        onAddAsset={handleAddAsset}
        onClose={() => setIsAddCryptoVisible(false)}
        selectedAssetPairs={selectedAssetPairs}
        visible
      />
    );
  }

  if (isBuyCryptoVisible) {
    return (
      <BuyCryptoScreen
        balanceCents={virtualPortfolio.balanceCents}
        holdings={virtualPortfolio.holdings}
        isPricesLoading={isLoading}
        isPortfolioLoading={isLoadingVirtualPortfolio}
        onBuy={handleBuyAsset}
        onClose={() => setIsBuyCryptoVisible(false)}
        priceByPair={priceByPair}
        portfolioError={virtualPortfolioError}
        startingBalanceCents={STARTING_VIRTUAL_BALANCE_CENTS}
        visible
      />
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.header}>
        <View style={styles.profile}>
          <View style={styles.avatar}>
            {profileImageUri ? (
              <Image
                accessibilityLabel="Profile photo"
                source={{ uri: profileImageUri }}
                style={styles.avatarImage}
              />
            ) : (
              <Text style={styles.avatarText}>{avatarInitials}</Text>
            )}
          </View>
          <View>
            <Text style={styles.greeting}>GOOD MORNING</Text>
            <Text style={styles.name}>{userDisplayName}</Text>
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
        <BalanceCard ticker={priceByPair.get("BTCUSDT")} />

        <View style={styles.actions}>
          {actions.map((action) => {
            const actionContent = (
              <>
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
              </>
            );

            if (action.label === "Buy") {
              return (
                <Pressable
                  key={action.label}
                  accessibilityRole="button"
                  accessibilityLabel="Buy cryptocurrency with virtual money"
                  disabled={isLoadingVirtualPortfolio}
                  onPress={() => setIsBuyCryptoVisible(true)}
                  style={[
                    styles.action,
                    isLoadingVirtualPortfolio && styles.addCryptoButtonDisabled,
                  ]}
                >
                  <>
                    {actionContent}
                    {isLoadingVirtualPortfolio ? (
                      <Text style={styles.actionLoading}>Loading...</Text>
                    ) : null}
                  </>
                </Pressable>
              );
            }

            return (
              <View key={action.label} style={styles.action}>
                {actionContent}
              </View>
            );
          })}
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Market Prices</Text>
          <View style={styles.marketActions}>
            <Text style={styles.seeAll}>
              {connectionStatus === "live"
                ? "LIVE"
                : connectionStatus === "reconnecting"
                  ? "RECONNECTING"
                  : "CONNECTING"}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Add cryptocurrencies"
              disabled={isLoadingAssetPreferences}
              onPress={() => setIsAddCryptoVisible(true)}
              style={[
                styles.addCryptoButton,
                isLoadingAssetPreferences && styles.addCryptoButtonDisabled,
              ]}
            >
              <Text style={styles.addCryptoButtonText}>
                {isLoadingAssetPreferences ? "Loading" : "+ Add"}
              </Text>
            </Pressable>
          </View>
        </View>
        {errorMessage ? (
          <Text accessibilityRole="alert" style={styles.marketError}>
            {errorMessage}
          </Text>
        ) : null}
        {assetPreferencesError ? (
          <Text accessibilityRole="alert" style={styles.marketError}>
            Saved dashboard currencies: {assetPreferencesError}
          </Text>
        ) : null}
        {virtualPortfolioError ? (
          <Text accessibilityRole="alert" style={styles.marketError}>
            Simulated portfolio: {virtualPortfolioError}
          </Text>
        ) : null}
        <View style={styles.assetList}>
          {assets.length === 0 ? (
            <Text style={styles.emptyAssetMessage}>
              No cryptocurrencies selected. Tap + Add to choose assets.
            </Text>
          ) : assets.map((asset, index) => {
            const ticker = priceByPair.get(asset.pair);

            return (
              <Animated.View
                key={asset.pair}
                entering={FadeInUp.delay(150 + index * 80).springify()}
              >
                <View style={styles.assetRow}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`View ${asset.name} chart`}
                    onPress={() =>
                      navigation.navigate("MarketChart", {
                        pair: asset.pair,
                        ticker: ticker ?? null,
                      })
                    }
                    style={styles.assetMain}
                  >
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
                      <Text style={styles.assetAmount}>{asset.symbol}/USDT</Text>
                    </View>
                    <View style={styles.assetValue}>
                      <Text style={styles.assetPrice}>
                        {ticker ? formatUsd(ticker.price) : isLoading ? "Loading..." : "--"}
                      </Text>
                      <Text
                        style={[
                          styles.assetChange,
                          { color: (ticker?.change24h ?? 0) < 0 ? colors.red : colors.green },
                        ]}
                      >
                        {ticker
                          ? `${ticker.change24h > 0 ? "+" : ""}${ticker.change24h.toFixed(2)}%`
                          : "--"}
                      </Text>
                    </View>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Remove ${asset.name} from dashboard`}
                    disabled={removingAssetPair !== null}
                    onPress={() => requestRemoveAsset(asset)}
                    style={[
                      styles.removeAssetButton,
                      removingAssetPair !== null && styles.addCryptoButtonDisabled,
                    ]}
                  >
                    <Text style={styles.removeAssetButtonText}>
                      {removingAssetPair === asset.pair ? "Removing..." : "Remove"}
                    </Text>
                  </Pressable>
                </View>
              </Animated.View>
            );
          })}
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
  avatarImage: {
    borderRadius: 20,
    height: "100%",
    width: "100%",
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
  actionLoading: {
    color: colors.subtle,
    fontSize: 9,
    marginTop: -4,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  marketActions: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: "700",
  },
  seeAll: {
    color: colors.subtle,
    fontSize: 13,
    fontWeight: "600",
  },
  addCryptoButton: {
    alignItems: "center",
    backgroundColor: colors.purple,
    borderRadius: 16,
    justifyContent: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  addCryptoButtonDisabled: {
    opacity: 0.6,
  },
  addCryptoButtonText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },
  marketError: {
    color: colors.red,
    fontSize: 12,
    marginBottom: 12,
  },
  assetList: {
    gap: 8,
    marginBottom: 26,
  },
  emptyAssetMessage: {
    color: colors.muted,
    fontSize: 13,
    paddingVertical: 16,
    textAlign: "center",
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
  assetMain: {
    alignItems: "center",
    flexDirection: "row",
    flex: 1,
  },
  removeAssetButton: {
    alignItems: "center",
    backgroundColor: colors.red,
    borderColor: colors.red,
    borderRadius: 14,
    borderWidth: 1,
    justifyContent: "center",
    marginLeft: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  removeAssetButtonText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "700",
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
