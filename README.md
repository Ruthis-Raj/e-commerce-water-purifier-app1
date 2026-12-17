<<<<<<< HEAD
# Califnco Water Purifier — E-Commerce App (Round 1 Assignment)

React Native (Expo) Android app for **Customers** and **Dealers**, a React + Vite + Tailwind **Admin panel** (Vercel), Firebase backend, Razorpay test payments, OpenStreetMap delivery location, and an **n8n** workflow that posts one product to Instagram daily.

```
Califnco-Water-Purifier-App/
├─ mobile/            Expo app (Expo Router, JS)
│  ├─ app/            screens: splash, login, register, (tabs) home/cart/orders/profile, product/[id], checkout, order/[id], service, notifications
│  └─ src/            firebase.js, context.js (auth/products/cart), notify.js (EmailJS/SMS/in-app), webviews.js (OSM map + Razorpay), ui.js, data/products.js (54 items)
├─ admin/             Vite + React + Tailwind admin  (+ api/create-order.js, api/verify-payment.js = Vercel serverless Razorpay backend)
├─ n8n/               califnco-instagram-workflow.json + Google Sheet templates (CSV)
└─ firestore.rules    Security rules
```

## Firestore data model
`users/{uid}` (role: customer | dealer | admin; dealers have `dealerStatus`: pending/approved/rejected) · `products/{id}` · `orders/{id}` (orderType customer|dealer, status, payment, address{text,lat,lng}) · `serviceBookings/{id}` · `notifications/{id}`.
Dealers are stored in `users` with `role: "dealer"` (one auth collection, role-based rules).

## 1. Firebase setup (once)
1. console.firebase.google.com → create project (Spark plan).
2. Build → Authentication → enable **Email/Password**.
3. Build → Firestore Database → create (production mode) → Rules tab → paste `firestore.rules` → Publish.
4. Project settings → Your apps → add **Web app** → copy the config values.
5. Create the admin: Authentication → Add user (email+password) → copy its UID → Firestore → collection `users` → document id = that UID → fields: `role` = `admin`, `name` = `Admin`, `email` = same email.

## 2. Mobile app
```bash
cd mobile
cp .env.example .env        # fill EXPO_PUBLIC_FIREBASE_* and EXPO_PUBLIC_API_BASE (your Vercel admin URL)
npm install
npx expo start -c           # scan QR with Expo Go on your Android phone
```
If Firestore `products` is empty the app shows the bundled 54-item catalogue; use Admin → Products → **Load starter catalogue** to put it in Firestore.

**APK**
```bash
npm i -g eas-cli && eas login
eas build:configure
eas build -p android --profile preview     # set "preview": {"android": {"buildType": "apk"}} in eas.json
```
(Env vars: add the `EXPO_PUBLIC_*` values to the EAS build via `eas env:create` or keep `.env` present.) Upload the downloaded .apk to Google Drive → "Anyone with the link can view".

## 3. Admin dashboard
```bash
cd admin
cp .env.example .env     # VITE_FIREBASE_* ; the server-only vars are for Vercel
npm install
npm run dev              # http://localhost:5173
```
**Deploy to Vercel**: push the repo to GitHub → vercel.com → Add New Project → import repo → **Root Directory = `admin`** → Framework: Vite → add every variable from `admin/.env.example` under Settings → Environment Variables (`FIREBASE_API_KEY` = same web API key; `RAZORPAY_KEY_ID` = `rzp_test_…`; `RAZORPAY_KEY_SECRET`) → Deploy. Put the resulting URL in `mobile/.env` as `EXPO_PUBLIC_API_BASE`. In Firebase Auth → Settings → Authorized domains add the Vercel domain.

## 4. Razorpay (test mode)
Dashboard → switch to Test Mode → Account & Settings → API Keys → generate `rzp_test_` key + secret. Flow: app → `/api/create-order` (server creates the Razorpay order) → Razorpay Checkout in a WebView → `/api/verify-payment` (server checks HMAC signature) → **only then** the order document is written with `paymentStatus: "paid"`. Cancelled/failed payments create no order. Test card `4111 1111 1111 1111`, any future date/CVV. "Cash on delivery" is also offered and is stored as `paymentStatus: "pending"`.

## 5. Notifications
- **In-app + device**: every event writes a `notifications` doc; the app listens in real time and raises a device notification while the app is running.
- **Email**: EmailJS — create a service + template using variables `{{to_email}}`, `{{subject}}`, `{{message}}`, enable "Allow non-browser/mobile API requests" in EmailJS security settings, fill `EXPO_PUBLIC_EMAILJS_*` and `VITE_EMAILJS_*`.
- **SMS**: TextBee (free, uses your own Android phone as gateway) — fill `EXPO_PUBLIC_TEXTBEE_*`.
- **True FCM remote push** needs an EAS development/production build plus `google-services.json`; not wired in this version (Expo Go on Android does not support remote push).

## 6. n8n Instagram automation
1. Run n8n: `docker run -it --rm -p 5678:5678 -v n8n_data:/home/node/.n8n docker.n8n.io/n8nio/n8n` → http://localhost:5678.
2. Google Sheet with two tabs: **Products** (import `n8n/products-sheet-template.csv`) and **PostLog** (header from `n8n/postlog-sheet-header.csv`).
3. n8n → Workflows → Import from file → `n8n/califnco-instagram-workflow.json`.
4. Credentials: Google Sheets OAuth2; **Header Auth** for Gemini (`x-goog-api-key: <key>` from aistudio.google.com); **Header Auth** for Hugging Face (`Authorization: Bearer hf_…`). Select them on the nodes; set the Sheet ID in the 3 Sheets nodes.
5. Open the **Config** node and set Cloudinary cloud name + unsigned upload preset, Instagram Business user id and a long-lived access token (permissions `instagram_content_publish`, `pages_show_list`; the IG account must be a Professional account linked to a Facebook Page).
6. Execute once manually to test, then **Activate** — it runs daily at 10:00 and rotates through the catalogue.
If the Hugging Face call fails, the workflow falls back to Pollinations (free, keyless) for the image — state this as your alternative tool. Failures (Instagram container/publish) are logged to `PostLog` with status FAILED.

## 7. Test checklist
Customer: register → login → search → product → cart qty → checkout (map pin) → order → history. Dealer: register as Dealer → Admin "Dealers & Approval" → Approve → Dealer login (Dealer tab) → wholesale prices → add ≥5 units → order → history. Admin: login → dashboard → products add/edit/delete/stock → orders status → service bookings → sales.

## Known limitations (honest list)
- Dark mode, referral system, image zoom and WhatsApp (WAHA) bonus are **not** implemented.
- Product pictures are clean category illustrations unless the admin sets an `imageUrl` per product (Cloudinary/ImgBB); they are not photos.
- `/api/create-order` trusts the cart total sent by the app (a production version should recompute from Firestore). Stock is not auto-decremented; admin edits stock.
- `EXPO_PUBLIC_*` keys are embedded in the APK (acceptable for free-tier demo keys; do not put secrets there).
=======
# E-Commerce-Water-Purifier-App
>>>>>>> 7f8ec3cca51638a59a84d6c32d0df875833d70bb
