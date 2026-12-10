# Resto Mobile (Ionic React + Capacitor)

Restaurant POS client for the Express + PostgreSQL backend (`backend.zip`).

## Run

```bash
cp .env.example .env     # set VITE_APP_BACKEND_URL (no trailing /api)
npm install
npm run dev              # http://localhost:5173
```

| Where the app runs | `VITE_APP_BACKEND_URL` |
|---|---|
| Browser / iOS simulator | `http://localhost:8000` |
| Android emulator | `http://10.0.2.2:8000` |
| Physical device | `http://<computer LAN IP>:8000` |

Vite inlines `VITE_*` values at build time, so restart `npm run dev` after editing `.env`.
Login for the seeded data: `admin@administrator.example.com` / `Qwerty123!`

## Native builds (Capacitor)
```bash
npm run build
npx cap add android      # or: npx cap add ios   (first time only)
npx cap sync
npx cap open android
ionic capacitor run android
ionic capacitor run android -l --external
```
`capacitor.config.ts` allows a plain-http backend for development. Serve the API over HTTPS in production and remove `server.cleartext` / `android.allowMixedContent`.

## Scripts
`npm run typecheck` · `npm run lint` · `npm test` (unit + component tests) · `npm run build`

## Structure
```
src/Service.tsx     one axios instance (base URL + /api, Bearer token, 401 handling, error normalising)
src/lib/            session store, mappers (number/string/legacy-Mongo prices), cart, validators, errors
src/hooks/          useLoader (race-safe loading + retry)
src/components/     MainLayout (tabs), OrderEditor (shared by Create + Checkout), OrderCard, DetailOrder ...
src/pages/          Login, ForgotPassword, ResetPassword, Home, Menu, History, Profile
```

## What was broken and how it was fixed
| Problem | Fix |
|---|---|
| Header key `"Authorization "` had a trailing space, so the server never saw the token | `Authorization: Bearer <token>` set by an axios interceptor |
| Menu/Home/Detail read `price['$numberDecimal']` (MongoDB); on the PostgreSQL API this is `undefined` and `.toLocaleString()` crashed the screen | numeric parsing that accepts number, numeric string and legacy shape |
| `/order/save` never sent `total_paid` / `checkout` → every order recorded $0 and ratings never rose | sent on every save (`lib/order.ts`, unit-tested) |
| Table dropdown had no default → "Table number is required"; "Please wait" overlay never closed after an error | first free table pre-selected; overlay always dismissed |
| Checkout let the table be changed, leaving the original table reserved forever | table is read-only when paying an open order |
| `Rating` threw `RangeError: Invalid array length` when max rating was 0 or the rating exceeded it | `starCount()` is clamped |
| Tab title came from `event.detail.tab` of a click event → title "Undefined" | `onIonTabsDidChange` |
| After finishing an order only the Home tab refreshed (stale `useCallback([])`) | shared `refreshKey` reloads all tabs |
| Home showed only the first 9 tables | all tables shown |
| History: search ran one keystroke behind, clearing the box didn't reset, infinite scroll re-requested empty pages forever, page state was stale | debounced search with request sequencing, `hasMore`, functional state updates |
| `onIonChange` on inputs (fires on blur) | `onIonInput` |
| Login kept a stale token (`if (!getItem)` before `setItem`) | session always overwritten |
| App routing computed "logged in" once; no route guards; a refresh always went to /login | reactive guards; 401 clears the session, shows a toast and returns to Login |
| `error.response.data.error` crashed when there was no response; validate.js error objects were shown as "[object Object]" | every failure is an `ApiError` with readable text |
| Profile: phone via `parseInt` lost leading zeros; cached user never refreshed; `Object.keys(string)` toasted letters; password min check rejected exactly 6 chars | fixed |
| Loading skeletons never stopped on errors; Disconnect screen had no retry; modals stayed "open" after a swipe-dismiss; dead menu button | error + Try Again states, `onDidDismiss`, removed |
| `.eslintrc.js` in an ESM project (`npm run lint` could not load), manifest icons missing, stale default tests, unused deps | `.eslintrc.cjs` + TS rules, manifest fixed, real tests, `moment`/`lodash`/`react-shimmer`/`query-string` removed |

Not carried over: avatar upload (the backend has no `/profile/upload` route) and the unused local `stores/Menu.tsx`.
