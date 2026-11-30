import { useMemo, useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { CRYPTO_ASSETS } from "@/constants/crypto-assets";
import { useTheme } from "@/contexts/theme-context";
import { formatUsd } from "@/services/crypto-market";

function formatQuantity(quantity, symbol) {
  return `${quantity.toLocaleString("en-US", {
    maximumFractionDigits: 8,
  })} ${symbol}`;
}

export function BuyCryptoScreen({
  visible,
  balanceCents,
  startingBalanceCents,
  holdings,
  isPricesLoading,
  isPortfolioLoading,
  portfolioError,
  priceByPair,
  onBuy,
  onClose,
}) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [selectedPair, setSelectedPair] = useState(CRYPTO_ASSETS[0].pair);
  const [amountInput, setAmountInput] = useState("100");
  const [isBuying, setIsBuying] = useState(false);
  const [purchaseResult, setPurchaseResult] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const selectedAsset =
    CRYPTO_ASSETS.find((asset) => asset.pair === selectedPair) ?? CRYPTO_ASSETS[0];
  const ticker = priceByPair.get(selectedAsset.pair);
  const amount = Number(amountInput);
  const amountCents = Math.round(amount * 100);
  const isAmountValid =
    Number.isFinite(amount) &&
    amountCents >= 100 &&
    Math.abs(amount * 100 - amountCents) < 0.001;
  const hasEnoughFunds = Number.isFinite(amountCents) && amountCents <= balanceCents;
  const estimatedQuantity =
    ticker?.price > 0 && isAmountValid ? amount / ticker.price : null;
  const canBuy =
    !isBuying &&
    !isPortfolioLoading &&
    Boolean(ticker?.price > 0) &&
    isAmountValid &&
    hasEnoughFunds;

  function updateAmount(value) {
    const normalized = value.replace(",", ".").replace(/[^0-9.]/g, "");
    const [whole, ...fractionParts] = normalized.split(".");
    const nextValue =
      fractionParts.length > 0
        ? `${whole}.${fractionParts.join("").slice(0, 2)}`
        : whole;

    setAmountInput(nextValue);
    setPurchaseResult(null);
    setErrorMessage("");
  }

  async function handleBuy() {
    if (!canBuy) {
      return;
    }

    setIsBuying(true);
    setPurchaseResult(null);
    setErrorMessage("");

    try {
      const result = await onBuy(selectedAsset.pair, amountCents);
      setPurchaseResult({ ...result, asset: selectedAsset });
    } catch (error) {
      setErrorMessage(error.message || "Unable to complete this simulation.");
    } finally {
      setIsBuying(false);
    }
  }

  const portfolioHoldings = Object.entries(holdings).filter(
    ([, holding]) => holding.quantity > 0
  );

  return (
    <Modal
      animationType="slide"
      onRequestClose={onClose}
      visible={visible}
    >
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Buy crypto</Text>
            <Text style={styles.subtitle}>Practice with virtual money</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close buy screen"
            onPress={onClose}
            style={styles.closeButton}
          >
            <Text style={styles.closeButtonText}>Done</Text>
          </Pressable>
        </View>

        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.balanceCard}>
            <Text style={styles.balanceLabel}>VIRTUAL CASH AVAILABLE</Text>
            <Text style={styles.balanceValue}>{formatUsd(balanceCents / 100)}</Text>
            <Text style={styles.balanceCaption}>
              Starting balance: {formatUsd(startingBalanceCents / 100)}
            </Text>
          </View>
          {isPortfolioLoading ? (
            <Text style={styles.loadingMessage}>Loading saved portfolio...</Text>
          ) : null}
          {portfolioError ? (
            <Text accessibilityRole="alert" style={styles.errorText}>
              {portfolioError}
            </Text>
          ) : null}

          <Text style={styles.sectionTitle}>Choose cryptocurrency</Text>
          <ScrollView
            horizontal
            contentContainerStyle={styles.assetPicker}
            showsHorizontalScrollIndicator={false}
          >
            {CRYPTO_ASSETS.map((asset) => {
              const isSelected = asset.pair === selectedPair;

              return (
                <Pressable
                  key={asset.pair}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  disabled={isBuying}
                  onPress={() => {
                    setSelectedPair(asset.pair);
                    setPurchaseResult(null);
                    setErrorMessage("");
                  }}
                  style={[
                    styles.assetOption,
                    isSelected && styles.selectedAssetOption,
                  ]}
                >
                  <Text
                    style={[
                      styles.assetOptionText,
                      isSelected && styles.selectedAssetOptionText,
                    ]}
                  >
                    {asset.symbol}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <View style={styles.selectedAssetCard}>
            <View
              style={[
                styles.assetIcon,
                { backgroundColor: `${selectedAsset.color}20` },
              ]}
            >
              <Text style={[styles.assetMark, { color: selectedAsset.color }]}>
                {selectedAsset.mark}
              </Text>
            </View>
            <View style={styles.selectedAssetDetails}>
              <Text style={styles.assetName}>{selectedAsset.name}</Text>
              <Text style={styles.assetSymbol}>{selectedAsset.symbol}/USDT</Text>
            </View>
            <View style={styles.priceDetails}>
              <Text style={styles.marketPrice}>
                {ticker
                  ? formatUsd(ticker.price)
                  : isPricesLoading
                    ? "Loading price..."
                    : "Price unavailable"}
              </Text>
              {ticker ? (
                <Text
                  style={[
                    styles.marketChange,
                    { color: ticker.change24h < 0 ? colors.red : colors.green },
                  ]}
                >
                  {ticker.change24h > 0 ? "+" : ""}
                  {ticker.change24h.toFixed(2)}%
                </Text>
              ) : null}
            </View>
          </View>

          <Text style={styles.sectionTitle}>Amount to spend</Text>
          <View style={styles.amountInputContainer}>
            <Text style={styles.currencyPrefix}>$</Text>
            <TextInput
              accessibilityLabel="Amount in US dollars"
              keyboardType="decimal-pad"
              editable={!isBuying}
              maxLength={12}
              onChangeText={updateAmount}
              placeholder="100.00"
              placeholderTextColor={colors.subtle}
              selectTextOnFocus
              style={styles.amountInput}
              value={amountInput}
            />
            <Text style={styles.currencySuffix}>USD</Text>
          </View>

          <View style={styles.estimateRow}>
            <Text style={styles.estimateLabel}>Estimated amount</Text>
            <Text style={styles.estimateValue}>
              {estimatedQuantity === null
                ? "--"
                : formatQuantity(estimatedQuantity, selectedAsset.symbol)}
            </Text>
          </View>
          {isAmountValid && !hasEnoughFunds ? (
            <Text accessibilityRole="alert" style={styles.errorText}>
              Not enough virtual cash for this purchase.
            </Text>
          ) : null}
          {amountInput !== "" && !isAmountValid ? (
            <Text accessibilityRole="alert" style={styles.errorText}>
              Enter at least $1.00 to buy.
            </Text>
          ) : null}
          {errorMessage ? (
            <Text accessibilityRole="alert" style={styles.errorText}>
              {errorMessage}
            </Text>
          ) : null}
          {purchaseResult ? (
            <View style={styles.successCard}>
              <Text style={styles.successTitle}>Purchase simulated</Text>
              <Text style={styles.successMessage}>
                Bought{" "}
                {formatQuantity(
                  purchaseResult.quantity,
                  purchaseResult.asset.symbol
                )}{" "}
                for {formatUsd(purchaseResult.amountCents / 100)} at{" "}
                {formatUsd(purchaseResult.price)} each.
              </Text>
            </View>
          ) : null}

          <Pressable
            accessibilityRole="button"
            disabled={!canBuy}
            onPress={handleBuy}
            style={[
              styles.buyButton,
              !canBuy && styles.buyButtonDisabled,
            ]}
          >
            <Text style={styles.buyButtonText}>
              {isBuying ? "Saving purchase..." : `Buy ${selectedAsset.symbol}`}
            </Text>
          </Pressable>

          <Text style={styles.sectionTitle}>Your simulated holdings</Text>
          {portfolioHoldings.length ? (
            <View style={styles.holdingsList}>
              {portfolioHoldings.map(([pair, holding]) => {
                const asset = CRYPTO_ASSETS.find((item) => item.pair === pair);
                const currentTicker = priceByPair.get(pair);

                if (!asset) {
                  return null;
                }

                return (
                  <View key={pair} style={styles.holdingRow}>
                    <View>
                      <Text style={styles.holdingName}>{asset.name}</Text>
                      <Text style={styles.holdingQuantity}>
                        {formatQuantity(holding.quantity, asset.symbol)}
                      </Text>
                    </View>
                    <Text style={styles.holdingValue}>
                      {currentTicker
                        ? formatUsd(holding.quantity * currentTicker.price)
                        : "--"}
                    </Text>
                  </View>
                );
              })}
            </View>
          ) : (
            <Text style={styles.emptyHoldings}>
              Your purchases will appear here.
            </Text>
          )}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
    safeArea: {
      backgroundColor: colors.background,
      flex: 1,
    },
    header: {
      alignItems: "center",
      borderBottomColor: colors.border,
      borderBottomWidth: 1,
      flexDirection: "row",
      justifyContent: "space-between",
      paddingHorizontal: 20,
      paddingVertical: 16,
    },
    title: {
      color: colors.text,
      fontSize: 20,
      fontWeight: "700",
    },
    subtitle: {
      color: colors.muted,
      fontSize: 12,
      marginTop: 4,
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
      fontWeight: "600",
    },
    content: {
      padding: 20,
      paddingBottom: 36,
    },
    balanceCard: {
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderRadius: 18,
      borderWidth: 1,
      marginBottom: 24,
      padding: 18,
    },
    balanceLabel: {
      color: colors.muted,
      fontSize: 11,
      fontWeight: "700",
      letterSpacing: 0.7,
    },
    balanceValue: {
      color: colors.text,
      fontSize: 30,
      fontWeight: "700",
      marginTop: 8,
    },
    balanceCaption: {
      color: colors.subtle,
      fontSize: 12,
      marginTop: 4,
    },
    loadingMessage: {
      color: colors.muted,
      fontSize: 13,
      marginBottom: 12,
    },
    sectionTitle: {
      color: colors.text,
      fontSize: 17,
      fontWeight: "700",
      marginBottom: 12,
      marginTop: 8,
    },
    assetPicker: {
      gap: 8,
      paddingBottom: 16,
    },
    assetOption: {
      alignItems: "center",
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderRadius: 18,
      borderWidth: 1,
      justifyContent: "center",
      minWidth: 60,
      paddingHorizontal: 14,
      paddingVertical: 10,
    },
    selectedAssetOption: {
      backgroundColor: colors.purple,
      borderColor: colors.purple,
    },
    assetOptionText: {
      color: colors.muted,
      fontSize: 12,
      fontWeight: "700",
    },
    selectedAssetOptionText: {
      color: "#FFFFFF",
    },
    selectedAssetCard: {
      alignItems: "center",
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderRadius: 14,
      borderWidth: 1,
      flexDirection: "row",
      marginBottom: 16,
      padding: 12,
    },
    assetIcon: {
      alignItems: "center",
      borderRadius: 21,
      height: 42,
      justifyContent: "center",
      marginRight: 12,
      width: 42,
    },
    assetMark: {
      fontSize: 20,
      fontWeight: "700",
    },
    selectedAssetDetails: {
      flex: 1,
      gap: 3,
    },
    assetName: {
      color: colors.text,
      fontSize: 14,
      fontWeight: "700",
    },
    assetSymbol: {
      color: colors.subtle,
      fontSize: 11,
    },
    priceDetails: {
      alignItems: "flex-end",
      gap: 3,
    },
    marketPrice: {
      color: colors.text,
      fontSize: 13,
      fontWeight: "700",
    },
    marketChange: {
      fontSize: 11,
      fontWeight: "600",
    },
    amountInputContainer: {
      alignItems: "center",
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderRadius: 14,
      borderWidth: 1,
      flexDirection: "row",
      minHeight: 58,
      paddingHorizontal: 16,
    },
    currencyPrefix: {
      color: colors.muted,
      fontSize: 20,
      fontWeight: "600",
      marginRight: 8,
    },
    amountInput: {
      color: colors.text,
      flex: 1,
      fontSize: 20,
      fontWeight: "600",
      paddingVertical: 12,
    },
    currencySuffix: {
      color: colors.subtle,
      fontSize: 12,
      fontWeight: "700",
    },
    estimateRow: {
      alignItems: "center",
      flexDirection: "row",
      justifyContent: "space-between",
      marginTop: 14,
    },
    estimateLabel: {
      color: colors.muted,
      fontSize: 13,
    },
    estimateValue: {
      color: colors.text,
      fontSize: 14,
      fontWeight: "700",
    },
    errorText: {
      color: colors.red,
      fontSize: 12,
      marginTop: 10,
    },
    successCard: {
      backgroundColor: `${colors.green}18`,
      borderColor: `${colors.green}55`,
      borderRadius: 12,
      borderWidth: 1,
      marginTop: 16,
      padding: 12,
    },
    successTitle: {
      color: colors.green,
      fontSize: 13,
      fontWeight: "700",
    },
    successMessage: {
      color: colors.text,
      fontSize: 12,
      lineHeight: 18,
      marginTop: 4,
    },
    buyButton: {
      alignItems: "center",
      backgroundColor: colors.purple,
      borderRadius: 14,
      justifyContent: "center",
      marginTop: 18,
      minHeight: 50,
    },
    buyButtonDisabled: {
      opacity: 0.5,
    },
    buyButtonText: {
      color: "#FFFFFF",
      fontSize: 14,
      fontWeight: "700",
    },
    holdingsList: {
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderRadius: 14,
      borderWidth: 1,
      paddingHorizontal: 14,
    },
    holdingRow: {
      alignItems: "center",
      borderBottomColor: colors.border,
      borderBottomWidth: 1,
      flexDirection: "row",
      justifyContent: "space-between",
      paddingVertical: 12,
    },
    holdingName: {
      color: colors.text,
      fontSize: 13,
      fontWeight: "700",
    },
    holdingQuantity: {
      color: colors.subtle,
      fontSize: 11,
      marginTop: 3,
    },
    holdingValue: {
      color: colors.text,
      fontSize: 13,
      fontWeight: "600",
    },
    emptyHoldings: {
      color: colors.subtle,
      fontSize: 13,
      paddingVertical: 10,
    },
  });
}
