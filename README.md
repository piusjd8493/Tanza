# ShopPro

Sales, stock, workers, expenses and debts for a small shop.
One app for **the web, Android phones and Windows computers**. It works with and without internet.

## Download / Pakua

Open **[Releases](../../releases/latest)** and download:

| Device | File |
| --- | --- |
| Android phone | `ShopPro.apk` |
| Windows computer | `ShopPro-Setup-….exe` (installs) or `ShopPro-Portable-….exe` (runs without installing) |
| Any browser | the website: `https://<your-github-name>.github.io/<repo-name>/` |

On Android, allow "Install unknown apps" for your browser or Files app when the phone asks.

## How it works

- **First open:** the owner taps **"I am the owner: create my shop"**. The app makes a **shop code**.
- The owner then chooses **with password** or **no password**. This can be changed later in Settings, and no data is lost.
- **Workers** open ShopPro on their own phone, tap **"Join a shop"**, type the shop code (or open the owner's join link) and sign in with the username and password the owner gave them. Workers see only Sell.
- **Online:** everyone in the shop sees the same data live.
- **Offline:** the app keeps working. When the internet returns, all changes are sent automatically.
- The **"Shop code"** button (bottom left) shows the code and the join link again.

## One-time setup: Firebase (free)

The shared online data is kept in Google Firebase, on the free plan.

1. Go to <https://console.firebase.google.com> and sign in with your Google account.
2. **Create a project** (any name, e.g. `shoppro`). Google Analytics is not needed.
3. **Build → Authentication → Get started → Sign-in method → Anonymous → Enable → Save.**
4. **Build → Firestore Database → Create database →** choose a location near you → **Start in production mode**.
5. In Firestore open the **Rules** tab, replace everything with the contents of [`firestore.rules`](firestore.rules) and press **Publish**.
6. **Project settings (gear icon) → Your apps → Web (`</>`)** → give it a name → **Register app**. Copy the values of `firebaseConfig`.
7. Paste them into [`src/firebase-config.js`](src/firebase-config.js) and commit. A new website, APK and .exe are built automatically.

Until step 7 is done, the app still works but saves only on each device.

## For developers

```bash
npm ci
npm run build     # makes www/ from src/
npm run serve     # website on http://localhost:8080
npm run pc        # Windows/Mac/Linux app (Electron)
npm run android:sync  # after `npx cap add android`
```

- `src/ShopPro.html` – the app itself (originally built to run inside Claude).
- `src/shoppro-online.js` – gives the app the storage it expects (`window.claude.use("db" | "user" | "assets")`), backed by Firebase Firestore with offline cache and anonymous sign-in. Each shop's data is under `tenants/<shop code>/`.
- `src/tz-brain.js` – the smart brain: selling speed, days left, how many to buy, prices below cost and other advice, worked out again after every change. Check its maths with `npm run test:brain`.
- `src/tz-motion.js` – the motion inside the app: opening pages, charts, a product flying into the sale, the tick of a saved sale. It plays once, only after a tap, and stops when the page scrolls.
- `scripts/build.mjs` – copies the app into `www/`, adds Firebase, and replaces texts that pointed to claude.ai.
- `site/` – the public pages Google can read (`/duka/` in Kiswahili, `/shop-app/` in English). `scripts/site.mjs` puts them on the website only, with `sitemap.xml`. Try them with `TZ_SITE=1 npm run build`. `site/google….html` proves to Google who owns the site: never remove it.
- `electron/` – the Windows app. `capacitor.config.json` – the Android app.
- `.github/workflows/build.yml` – on every push to `main`: website to GitHub Pages, APK and .exe to Releases.

### Android updates without uninstalling (optional)

Without a signing key, each build is signed with a new test key, so to update the phone app you must uninstall the old one first (shop data is safe online). To avoid this, add two repository secrets (Settings → Secrets and variables → Actions):

- `ANDROID_KEYSTORE_B64` – your keystore file in base64 (alias `shoppro`)
- `ANDROID_KEYSTORE_PASSWORD` – its password

### What is new in a version

Every build puts `version.json` on the website, and the apps tell people about it by themselves. Before a release, add one short line for each change people will notice at the top of `src/whats-new.json`, with the next number `n` and the words in every language. Add `"buyer": true` when buyers see the change too. Item 0 shows when nothing was added.
