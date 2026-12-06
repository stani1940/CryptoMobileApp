# CryptoMobileApp

## 1. Project Overview

- **Application name:** CryptoMobileApp
- **Category:** Finance / cryptocurrency
- **Main purpose:** View live cryptocurrency prices and charts, manage a personal dashboard, and try purchases with virtual cash. It gives users a simple place to follow selected markets without making real trades.

## 2. User Access & Permissions

- **Guest:** Can register or log in. The rest of the app is available after authentication.
- **Authenticated user:** Can view the Home dashboard, open the Explore tab, view market charts, choose dashboard currencies, and make simulated purchases.
- **Explore note:** The Explore tab currently contains starter/template content.

## 3. Authentication & Session Handling

- On launch, the app checks the in-memory session held by `AuthContext`. With no session, it shows Register and Login.
- Login and registration use Supabase Auth. A successful response with a session opens the authenticated app.
- Signing out calls Supabase and clears the in-memory session.
- **Session persistence:** The session is held in React Context only. It is not persisted, so restarting the app requires signing in again.

## 4. Navigation Structure

- **Root navigation:** React Navigation switches between the authentication stack and the signed-in stack based on the session.
- **Main navigation:** Two bottom tabs — Home and Explore.
- **Nested navigation:** The signed-in stack contains the tabs and a Market Chart screen. Add Cryptocurrency and Buy Crypto open as modal screens from the dashboard.

## 5. List → Details Flow

- **Overview:** Home lists the user's selected cryptocurrencies with live price and 24-hour change.
- **Interaction:** Tapping a currency opens its market chart.
- **Details:** The chart screen receives the market `pair` and current `ticker` in route parameters. Users can change the chart interval.

## 6. Data Source & Backend

- **Backend:** Supabase provides authentication and stores dashboard currency preferences and simulated portfolios.
- **Market data:** Binance provides live prices, 24-hour statistics, and chart candles.
- **Configuration:** Set `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` in `.env`.

## 7. Data Operations (CRUD)

- **Read:** The app loads saved currency selections and simulated portfolio data from Supabase, and fetches market data from Binance.
- **Create:** Users add currencies to their dashboard. Registration creates a Supabase account. Simulated purchases are submitted through a Supabase RPC.
- **Update / Delete:** Dashboard selections are saved as a per-user list; adding or removing a currency updates that list. Simulated purchases update the stored portfolio. There is no real crypto trading.

## 8. Forms & Validation

### Forms

- Login: email and password.
- Registration: email and password, with an optional profile photo.
- Buy Crypto: currency selection and USD amount.

### Validation rules

- **Email:** Required and trimmed before submission. Email format is not checked in the app.
- **Password:** Required. No additional length or complexity rule is enforced by the form.
- **Purchase amount:** Must be at least $1.00, use at most two decimal places, and not exceed the available virtual balance.

## 9. Native Device Features

- **Feature:** Image Picker.
- **Usage:** During registration, users can choose and crop an optional profile photo from their device's image library. The selected URI is held in app state; the image is not uploaded to Supabase.

## 10. Typical User Flow

1. Register or log in.
2. View live prices on the Home dashboard and add or remove currencies.
3. Tap a currency to view its chart, or open Buy Crypto to choose an amount.
4. Review the simulated purchase and updated virtual holdings.

## 11. Error & Edge Case Handling

- **Authentication:** Missing credentials and Supabase errors are shown on the form. If registration returns no active session, the app explains that email confirmation may need configuration.
- **Network and market data:** Binance and Supabase errors are shown in the relevant screen. The market feed attempts to reconnect if its live connection drops.
- **Saved data:** If preferences or portfolio data cannot be loaded, the dashboard shows an error and uses its default selection or starting virtual balance.
- **Empty states:** The dashboard explains when no currencies are selected; the purchase screen explains when there are no holdings.

## Run the app

```bash
npm install
npx expo start
```

## Build an Android APK

Download the published APK from the [v1.0.0 release](https://github.com/stani1940/CryptoMobileApp/releases/tag/v1.0.0).

Generate the Android project, then build a release APK:

```bash
npx expo prebuild --platform android
cd android
./gradlew assembleRelease
```

The APK is created at `android/app/build/outputs/apk/release/app-release.apk`.
To build and install the app directly on a connected Android device, run:

```bash
npx expo run:android
```
