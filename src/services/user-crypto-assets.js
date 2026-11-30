import { CRYPTO_ASSETS } from "@/constants/crypto-assets";

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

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

async function requestUserCryptoAssets(path, accessToken, options = {}) {
  const { url, anonKey } = getSupabaseConfig();
  const response = await fetch(`${url}/rest/v1/user_crypto_assets${path}`, {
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

export async function fetchUserCryptoAssets(accessToken, userId) {
  if (!accessToken || !userId) {
    throw new Error("An active user session is required to load crypto assets.");
  }

  const query = new URLSearchParams({
    select: "pair",
    user_id: `eq.${userId}`,
    order: "created_at.asc",
  });
  const data = await requestUserCryptoAssets(`?${query}`, accessToken);

  if (!Array.isArray(data) || data.some((asset) => typeof asset?.pair !== "string")) {
    throw new Error("Supabase returned an invalid crypto assets list.");
  }

  return [...new Set(data.map((asset) => asset.pair))];
}

export async function addUserCryptoAsset(accessToken, userId, pair) {
  if (!accessToken || !userId) {
    throw new Error("An active user session is required to save crypto assets.");
  }

  if (!CRYPTO_ASSETS.some((asset) => asset.pair === pair)) {
    throw new Error(`Unsupported cryptocurrency market: ${pair}.`);
  }

  await requestUserCryptoAssets("?on_conflict=user_id,pair", accessToken, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Prefer: "resolution=ignore-duplicates,return=minimal",
    },
    body: JSON.stringify({ user_id: userId, pair }),
  });
}
