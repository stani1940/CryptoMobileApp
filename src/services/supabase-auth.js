const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

export async function signUpWithEmail(email, password) {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    throw new Error(
      'Supabase is not configured. Add its URL and anon key to the .env file.'
    );
  }

  const response = await fetch(
    `${SUPABASE_URL.replace(/\/+$/, '')}/auth/v1/signup`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: SUPABASE_ANON_KEY,
      },
      body: JSON.stringify({ email, password }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.msg ||
        data.error_description ||
        data.message ||
        data.error ||
        'Registration failed'
    );
  }

  const session =
    data.session ??
    (data.access_token && data.refresh_token ? data : null);

  return { ...data, session };
}
