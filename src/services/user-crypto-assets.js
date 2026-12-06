import { CRYPTO_ASSETS } from "@/constants/crypto-assets";

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
const PREFERENCES_TABLE = "user_crypto_asset_preferences";
const LEGACY_ASSETS_TABLE = "user_crypto_assets";
const DEFAULT_ASSET_PAIRS = CRYPTO_ASSETS.slice(0, 5).map((asset) => asset.pair);
const SUPPORTED_ASSET_PAIRS = new Set(
  CRYPTO_ASSETS.map((asset) => asset.pair)
);

function getSupabaseConfig() {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    throw new Error(
      "Supabase is not configured. Add its URL and anon key to the .env file."
    );
  }

  return {
    url: SUPABASE_URL.replace(/\/+$/, ""),
    anonKey: SUPABASE_ANON_KEY,
  };
}

async function requestSupabaseTable(table, path, accessToken, options = {}) {
  const { url, anonKey } = getSupabaseConfig();
  const response = await fetch(`${url}/rest/v1/${table}${path}`, {
    ...options,
    headers: {
      apikey: anonKey,
      Authorization: `Bearer ${accessToken}`,
      ...options.headers,
    },
  });
  const responseText = await response.text();
  let data;

  try {
    data = responseText ? JSON.parse(responseText) : null;
  } catch {
    throw new Error("Supabase returned an invalid crypto assets response.");
  }

  if (!response.ok) {
    throw new Error(
      data?.message ||
        data?.details ||
        data?.hint ||
        `Supabase request failed (${response.status}).`
    );
  }

  return data;
}

function parseSelectedPairs(pairs) {
  if (!Array.isArray(pairs) || pairs.some((pair) => typeof pair !== "string")) {
    throw new Error("Supabase returned an invalid crypto assets list.");
  }

  return [...new Set(pairs.filter((pair) => SUPPORTED_ASSET_PAIRS.has(pair)))];
}

async function saveUserCryptoAssetPreferences(accessToken, userId, pairs) {
  const selectedPairs = [...new Set(pairs)];
  if (selectedPairs.some((pair) => !SUPPORTED_ASSET_PAIRS.has(pair))) {
    throw new Error("The dashboard contains an unsupported cryptocurrency.");
  }

  const query = new URLSearchParams({
    on_conflict: "user_id",
    select: "selected_pairs",
  });
  const data = await requestSupabaseTable(
    PREFERENCES_TABLE,
    `?${query}`,
    accessToken,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Prefer: "resolution=merge-duplicates,return=representation",
      },
      body: JSON.stringify({ user_id: userId, selected_pairs: selectedPairs }),
    }
  );

  if (
    !Array.isArray(data) ||
    data.length !== 1 ||
    !Array.isArray(data[0]?.selected_pairs)
  ) {
    throw new Error("Supabase did not save the dashboard crypto selection.");
  }

  return parseSelectedPairs(data[0].selected_pairs);
}

export async function fetchUserCryptoAssets(accessToken, userId) {
  if (!accessToken || !userId) {
    throw new Error("An active user session is required to load crypto assets.");
  }

  const preferencesQuery = new URLSearchParams({
    select: "selected_pairs",
    user_id: `eq.${userId}`,
  });
  const preferenceRows = await requestSupabaseTable(
    PREFERENCES_TABLE,
    `?${preferencesQuery}`,
    accessToken
  );

  if (
    !Array.isArray(preferenceRows) ||
    preferenceRows.some((row) => !Array.isArray(row?.selected_pairs)) ||
    preferenceRows.length > 1
  ) {
    throw new Error("Supabase returned an invalid crypto assets list.");
  }

  if (preferenceRows.length === 1) {
    return parseSelectedPairs(preferenceRows[0].selected_pairs);
  }

  const legacyQuery = new URLSearchParams({
    select: "pair",
    user_id: `eq.${userId}`,
    order: "created_at.asc",
  });
  const legacyRows = await requestSupabaseTable(
    LEGACY_ASSETS_TABLE,
    `?${legacyQuery}`,
    accessToken
  );

  if (
    !Array.isArray(legacyRows) ||
    legacyRows.some((asset) => typeof asset?.pair !== "string")
  ) {
    throw new Error("Supabase returned an invalid crypto assets list.");
  }

  const legacyPairs = parseSelectedPairs(legacyRows.map((asset) => asset.pair));
  return saveUserCryptoAssetPreferences(accessToken, userId, [
    ...DEFAULT_ASSET_PAIRS,
    ...legacyPairs,
  ]);
}

export async function addUserCryptoAsset(accessToken, userId, pair) {
  if (!accessToken || !userId) {
    throw new Error("An active user session is required to save crypto assets.");
  }

  if (!CRYPTO_ASSETS.some((asset) => asset.pair === pair)) {
    throw new Error(`Unsupported cryptocurrency market: ${pair}.`);
  }

  const selectedPairs = await fetchUserCryptoAssets(accessToken, userId);
  if (selectedPairs.includes(pair)) {
    return selectedPairs;
  }

  return saveUserCryptoAssetPreferences(accessToken, userId, [
    ...selectedPairs,
    pair,
  ]);
}

export async function removeUserCryptoAsset(accessToken, userId, pair) {
  if (!accessToken || !userId) {
    throw new Error("An active user session is required to remove crypto assets.");
  }

  if (!CRYPTO_ASSETS.some((asset) => asset.pair === pair)) {
    throw new Error(`Unsupported cryptocurrency market: ${pair}.`);
  }

  const selectedPairs = await fetchUserCryptoAssets(accessToken, userId);
  if (!selectedPairs.includes(pair)) {
    throw new Error("The cryptocurrency was not removed. Please try again.");
  }

  return saveUserCryptoAssetPreferences(
    accessToken,
    userId,
    selectedPairs.filter((selectedPair) => selectedPair !== pair)
  );
}
