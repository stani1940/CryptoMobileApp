import { useMemo, useState } from "react";
import {
  Alert,
  Modal,
  Pressable,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { CRYPTO_ASSETS } from "@/constants/crypto-assets";
import { useTheme } from "@/contexts/theme-context";

export function AddCryptoScreen({
  visible,
  selectedAssetPairs,
  onAddAsset,
  onClose,
}) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [pendingAsset, setPendingAsset] = useState(null);
  const [savingAssetPair, setSavingAssetPair] = useState(null);

  async function addAsset(asset) {
    setSavingAssetPair(asset.pair);

    try {
      await onAddAsset(asset.pair);
      setPendingAsset(null);
    } catch (error) {
      const message = error.message || "Unable to save this cryptocurrency.";
      if (Platform.OS === "web") {
        globalThis.alert(message);
      } else {
        Alert.alert("Unable to add cryptocurrency", message);
      }
    } finally {
      setSavingAssetPair(null);
    }
  }

  function requestAddAsset(asset) {
    if (Platform.OS === "web") {
      setPendingAsset(asset);
      return;
    }

    Alert.alert(
      "Add cryptocurrency?",
      `Add ${asset.name} to your dashboard?`,
      [
        { text: "Cancel", style: "cancel" },
        { text: "Done", onPress: () => addAsset(asset) },
      ]
    );
  }

  function handleModalRequestClose() {
    if (savingAssetPair) {
      return;
    }

    if (pendingAsset) {
      setPendingAsset(null);
      return;
    }

    onClose();
  }

  return (
    <Modal
      animationType="slide"
      onRequestClose={handleModalRequestClose}
      visible={visible}
    >
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Add cryptocurrency</Text>
            <Text style={styles.subtitle}>Choose currencies for your dashboard</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Done adding cryptocurrencies"
            disabled={savingAssetPair !== null}
            onPress={onClose}
            style={[
              styles.doneButton,
              savingAssetPair !== null && styles.disabledButton,
            ]}
          >
            <Text style={styles.doneButtonText}>Done</Text>
          </Pressable>
        </View>

        <ScrollView
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        >
          {CRYPTO_ASSETS.map((asset) => {
            const isAdded = selectedAssetPairs.includes(asset.pair);
            const isSaving = savingAssetPair === asset.pair;

            return (
              <View key={asset.pair} style={styles.assetRow}>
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
                  <Text style={styles.assetSymbol}>{asset.symbol}/USDT</Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={
                    isAdded ? `${asset.name} already added` : `Add ${asset.name}`
                  }
                  accessibilityState={{ disabled: isAdded }}
                  disabled={isAdded || savingAssetPair !== null}
                  onPress={() => requestAddAsset(asset)}
                  style={[
                    styles.addButton,
                    isAdded && styles.addedButton,
                    savingAssetPair !== null && styles.disabledButton,
                  ]}
                >
                  <Text
                    style={[
                      styles.addButtonText,
                      isAdded && styles.addedButtonText,
                    ]}
                  >
                    {isAdded ? "Added" : isSaving ? "Adding..." : "Add"}
                  </Text>
                </Pressable>
              </View>
            );
          })}
        </ScrollView>
        {pendingAsset ? (
          <View style={styles.confirmationOverlay}>
            <View
              accessibilityRole="alert"
              accessibilityViewIsModal
              style={styles.confirmationDialog}
            >
              <Text style={styles.confirmationTitle}>Add cryptocurrency?</Text>
              <Text style={styles.confirmationMessage}>
                Add {pendingAsset.name} to your dashboard?
              </Text>
              <View style={styles.confirmationActions}>
                <Pressable
                  accessibilityRole="button"
                  disabled={savingAssetPair !== null}
                  onPress={() => setPendingAsset(null)}
                  style={styles.cancelButton}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  disabled={savingAssetPair !== null}
                  onPress={() => addAsset(pendingAsset)}
                  style={styles.confirmButton}
                >
                  <Text style={styles.confirmButtonText}>
                    {savingAssetPair === pendingAsset.pair ? "Adding..." : "Done"}
                  </Text>
                </Pressable>
              </View>
            </View>
          </View>
        ) : null}
      </SafeAreaView>
    </Modal>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: colors.background,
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
    doneButton: {
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderRadius: 18,
      borderWidth: 1,
      paddingHorizontal: 14,
      paddingVertical: 8,
    },
    doneButtonText: {
      color: colors.text,
      fontSize: 13,
      fontWeight: "600",
    },
    list: {
      gap: 8,
      padding: 20,
      paddingBottom: 36,
    },
    assetRow: {
      alignItems: "center",
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderRadius: 14,
      borderWidth: 1,
      flexDirection: "row",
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
    assetDetails: {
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
    addButton: {
      alignItems: "center",
      backgroundColor: colors.purple,
      borderRadius: 16,
      justifyContent: "center",
      minWidth: 68,
      paddingHorizontal: 12,
      paddingVertical: 8,
    },
    addedButton: {
      backgroundColor: colors.backgroundSelected,
    },
    addButtonText: {
      color: "#FFFFFF",
      fontSize: 12,
      fontWeight: "700",
    },
    addedButtonText: {
      color: colors.muted,
    },
    disabledButton: {
      opacity: 0.6,
    },
    confirmationOverlay: {
      alignItems: "center",
      backgroundColor: "rgba(0, 0, 0, 0.55)",
      bottom: 0,
      justifyContent: "center",
      left: 0,
      padding: 24,
      position: "absolute",
      right: 0,
      top: 0,
      zIndex: 1,
    },
    confirmationDialog: {
      backgroundColor: colors.backgroundElement,
      borderColor: colors.border,
      borderRadius: 18,
      borderWidth: 1,
      maxWidth: 360,
      padding: 20,
      width: "100%",
    },
    confirmationTitle: {
      color: colors.text,
      fontSize: 18,
      fontWeight: "700",
    },
    confirmationMessage: {
      color: colors.muted,
      fontSize: 14,
      lineHeight: 20,
      marginTop: 8,
    },
    confirmationActions: {
      flexDirection: "row",
      gap: 10,
      justifyContent: "flex-end",
      marginTop: 20,
    },
    cancelButton: {
      alignItems: "center",
      borderColor: colors.border,
      borderRadius: 16,
      borderWidth: 1,
      justifyContent: "center",
      minWidth: 76,
      paddingHorizontal: 12,
      paddingVertical: 9,
    },
    cancelButtonText: {
      color: colors.text,
      fontSize: 13,
      fontWeight: "600",
    },
    confirmButton: {
      alignItems: "center",
      backgroundColor: colors.purple,
      borderRadius: 16,
      justifyContent: "center",
      minWidth: 76,
      paddingHorizontal: 12,
      paddingVertical: 9,
    },
    confirmButtonText: {
      color: "#FFFFFF",
      fontSize: 13,
      fontWeight: "700",
    },
  });
}
