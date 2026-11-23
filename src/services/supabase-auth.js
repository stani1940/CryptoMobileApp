const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

function getSupabaseConfig() {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    throw new Error(
      'Supabase is not configured. Add its URL and anon key to the .env file.'
    );
  }

  return {
    url: SUPABASE_URL.replace(/\/+$/, ''),
    anonKey: SUPABASE_ANON_KEY,
  };
}

function getErrorMessage(data, fallback) {
  return (
    data?.msg ||
    data?.error_description ||
    data?.message ||
    data?.error ||
    fallback
  );
}

async function requestAuth(path, credentials, fallbackMessage) {
  const { url, anonKey } = getSupabaseConfig();

  const response = await fetch(`${url}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: anonKey,
    },
    body: JSON.stringify(credentials),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(getErrorMessage(data, fallbackMessage));
  }

  const session =
    data.session ??
    (data.access_token && data.refresh_token ? data : null);

  return { ...data, session };
}

export function signUpWithEmail(email, password) {
  return requestAuth(
    '/auth/v1/signup',
    { email, password },
    'Registration failed'
  );
}

export function signInWithEmail(email, password) {
  return requestAuth(
    '/auth/v1/token?grant_type=password',
    { email, password },
    'Invalid email or password'
  );
}

export async function signOutFromSupabase(accessToken) {
  const { url, anonKey } = getSupabaseConfig();
  const response = await fetch(`${url}/auth/v1/logout?scope=local`, {
    method: 'POST',
    headers: {
      apikey: anonKey,
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    const data = await response.json();
    throw new Error(getErrorMessage(data, 'Supabase sign out failed'));
  }
}
