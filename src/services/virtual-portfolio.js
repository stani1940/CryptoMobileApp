import { CRYPTO_ASSETS } from "@/constants/crypto-assets";

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
const SUPPORTED_PAIRS = new Set(CRYPTO_ASSETS.map((asset) => asset.pair));
export const STARTING_VIRTUAL_BALANCE_CENTS = 1_000_000;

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

async function requestPortfolio(path, accessToken, options = {}) {
  const { url, anonKey } = getSupabaseConfig();
  const response = await fetch(`${url}/rest/v1/${path}`, {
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
    throw new Error("Supabase returned an invalid virtual portfolio response.");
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

function parsePortfolio(row) {
  const balanceCents = Number(row?.balance_cents);

  if (!Number.isSafeInteger(balanceCents) || balanceCents < 0) {
    throw new Error("Supabase returned an invalid virtual cash balance.");
  }

  if (!row.holdings || typeof row.holdings !== "object" || Array.isArray(row.holdings)) {
    throw new Error("Supabase returned an invalid simulated holdings list.");
  }

  const holdings = {};
  Object.entries(row.holdings).forEach(([pair, holding]) => {
    const quantity = Number(holding?.quantity);
    const investedCents = Number(holding?.investedCents);

    if (
      !SUPPORTED_PAIRS.has(pair) ||
      !Number.isFinite(quantity) ||
      quantity < 0 ||
      !Number.isSafeInteger(investedCents) ||
      investedCents < 0
    ) {
      throw new Error("Supabase returned invalid simulated holding data.");
    }

    holdings[pair] = { quantity, investedCents };
  });

  return { balanceCents, holdings };
}

export async function fetchVirtualPortfolio(accessToken, userId) {
  if (!accessToken || !userId) {
    throw new Error("An active user session is required to load the portfolio.");
  }

  const query = new URLSearchParams({
    select: "balance_cents,holdings",
    user_id: `eq.${userId}`,
    limit: "1",
  });
  const rows = await requestPortfolio(
    `simulated_portfolios?${query}`,
    accessToken
  );

  if (!Array.isArray(rows) || rows.length > 1) {
    throw new Error("Supabase returned an invalid virtual portfolio.");
  }

  if (rows.length === 0) {
    return {
      balanceCents: STARTING_VIRTUAL_BALANCE_CENTS,
      holdings: {},
    };
  }

  return parsePortfolio(rows[0]);
}

export async function simulateCryptoPurchase(
  accessToken,
  pair,
  amountCents,
  marketPrice
) {
  if (!accessToken) {
    throw new Error("An active user session is required to buy cryptocurrency.");
  }

  if (!SUPPORTED_PAIRS.has(pair)) {
    throw new Error(`Unsupported cryptocurrency market: ${pair}.`);
  }

  if (!Number.isSafeInteger(amountCents) || amountCents < 100) {
    throw new Error("The minimum simulated purchase is $1.00.");
  }

  if (!Number.isFinite(marketPrice) || marketPrice <= 0) {
    throw new Error("A valid live market price is required.");
  }

  const result = await requestPortfolio(
    "rpc/simulate_crypto_purchase",
    accessToken,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        p_pair: pair,
        p_amount_cents: amountCents,
        p_market_price: marketPrice,
      }),
    }
  );

  const portfolio = parsePortfolio(result);
  const quantity = Number(result.quantity);
  const resultAmountCents = Number(result.amount_cents);
  const resultPrice = Number(result.price);

  if (
    !Number.isFinite(quantity) ||
    quantity <= 0 ||
    resultAmountCents !== amountCents ||
    !Number.isFinite(resultPrice) ||
    resultPrice <= 0
  ) {
    throw new Error("Supabase returned an invalid simulated purchase.");
  }

  return {
    ...portfolio,
    amountCents: resultAmountCents,
    price: resultPrice,
    quantity,
  };
}
