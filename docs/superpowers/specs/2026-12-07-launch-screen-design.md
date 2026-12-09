# Launch screen (Brô)

PR: FitBrother/fitbrother#53 · Branch: `feat/branded-launch-screen`

## Intent

The app opened on a blank screen while the bundle, fonts, session and Home data loaded. Give it a branded launch screen that follows the theme the user chose (light / dark / system).

## Chosen design: option C, "Brô anotando"

Same scene as the meal-processing card (`MealProcessingCard`): Brô swaps accessories every 1.8 s (headphones, magnifier, abacus), the label pulses and three bars fill. Options A (logo only), B (Brô standing) and D (ring that closes) were mocked and dropped.

Three layers, because the saved theme is only readable from JS:

1. **Native splash** (`expo-splash-screen` plugin in `app.json`): static Brô, follows the system theme. `userInterfaceStyle` is `automatic` so iOS reports the dark system theme.
2. **JS overlay** (`LaunchScreen`, `LaunchHost`): reads the saved preference through `ThemeProvider`, keeps Brô where the native image was, then animates. It opens complete (Brô with headphones, label, bars and the FitBrother logo at the bottom), with no staged reveal; the native image is the only part that shows Brô alone, since it cannot draw text or a bottom-aligned logo.
3. **Web/PWA** (`public/index.html`): inline script reads `fitbrother.theme` before first paint and renders the same complete layout in HTML/CSS, with the logo inlined so it paints at once. It lives outside `#root` so React mounting never wipes it, and the overlay removes it once it has painted (after the logo loaded, or 600 ms at most). A forced reload (pull to refresh calls `window.location.reload()`) shows the same splash.

## Decision: when does the splash close

**Decided (2026-12-07): hold the splash until the Home is fully ready**, so no skeleton shows on first open. Skeletons only appear when the user opens a tab that was not loaded yet.

Mechanism (`lib/launch/launch-context.tsx`):

- A gate calls `useLaunchHold(active)` while it is resolving. The splash closes once fonts are loaded and no hold is active for `LAUNCH_SETTLE_MS` (100 ms), which absorbs redirects between two gates.
- Holds today: `app/index.tsx` (session + profile check), `app/(app)/_layout.tsx` (profile + subscription), `app/(app)/index.tsx` (meals, daily summary and avatar of the first load).
- Any screen without a hold lets the splash close, so signed-out, onboarding, paywall and error screens never get stuck behind it.
- Safety net: `LAUNCH_MAX_MS` (5 s) closes the splash regardless, falling back to the skeletons that already exist.

### Trade-offs accepted

- On a slow network the user sees only Brô for longer instead of the Home skeleton, which shows the layout.
- Up to 5 s of splash if the network is bad; after that the skeletons take over.
- The destination is not always the Home, so "ready" means "the first screen without a hold".

### Fallback: the middle ground

If the longer splash feels worse than skeletons, hold only through the blocking gates (session, profile, subscription) and let the Home keep its own skeleton for meals and summary:

1. Delete `useLaunchHold(loadingDay)` in `app/(app)/index.tsx`.
2. Keep the holds in `app/index.tsx` and `app/(app)/_layout.tsx`.

That removes the "skeleton, then another skeleton" flicker without lengthening the splash on slow data. Dropping every hold goes back to closing as soon as fonts load.

## Who sees it

Only a returning user: the launch screen needs a saved session token. Without one (first visit, signed out) the web HTML splash is hidden by the head script via `data-fb-session="none"`, the React overlay is not mounted, and the native splash is released as soon as fonts are loaded. The native splash itself cannot be conditional (the OS draws it before any JS runs). Web looks for any `sb-*-auth-token` key in localStorage; native reads `AUTH_STORAGE_KEY` from SecureStore.

## Known limits

- Native splash needs a new native build (`expo prebuild` or an EAS build); `ios/` is gitignored.
- Saved theme different from the system theme: the native splash opens in the system theme, then the overlay switches (200 ms fade softens it).
- Android 12+ may crop the splash image into the system circle; check on a device.
- Not covered: app icon, PWA manifest `background_color`.
- `bro.svg` must be kept in sync with `components/domain/bro/Bro.tsx`; `scripts/generate-splash-image.sh` rebuilds `bro-splash.png`.

## Layout notes

- Brô is centered by his body, not by his SVG box (the box leaves room for accessories, so the body sits 14 units low). `bro.svg`/`bro-splash.png` use a body-centered viewBox and `LaunchScreen`/the HTML splash shift the live Brô up by the same amount.
- The overlay label uses the system font on purpose: the app fonts are still loading while it shows, and on web a not-yet-loaded font hides the text.
- The overlay has an explicit `zIndex`/`elevation` so nothing from the app tree mounting underneath can paint above it.
- A forced reload (F5, pull to refresh or the new-version banner, detected through the navigation timing type `reload`) shows "Atualizando o app" as the first label instead of "Abrindo o seu dia"; the data steps after it are the same. Native has no page reload, so it always shows the cold-start text.
