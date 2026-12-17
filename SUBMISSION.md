# Submission notes

**Approach & notes (2–3 lines):** Expo/React Native app (customer + dealer, role-based via Firestore `users.role`) and a React/Vite/Tailwind admin on Vercel share one Firestore with real-time listeners; Razorpay orders are created and signature-verified by Vercel serverless functions before any paid order is written. n8n runs a daily Gemini → image generation → Cloudinary → Instagram Graph API pipeline with Google Sheets logging.

**Alternative tools used:** Leaflet + OpenStreetMap/Nominatim (no Google Maps billing) · Pollinations as keyless fallback if Hugging Face is unavailable · Vercel serverless functions instead of Firebase Cloud Functions (not on Spark plan) · Firestore `notifications` + local device notifications instead of remote FCM (needs a dev build).

## Recording script (≤ 3:00, live, no cuts in the sync part)
0:00 phone + admin + Firestore side by side · 0:20 login, catalogue, product · 0:45 add to cart, map pin, Razorpay test card · 1:10 order appears in admin without refresh, same ID in Firestore (hold 5 s) · 1:30 notification/email · 1:45 dealer: approve, login, wholesale, bulk order, history · 2:10 n8n schedule trigger, past run, Instagram post (only if actually published) · 2:40 wrap-up.

## Checklist
[ ] Firebase project + rules published + admin user created  [ ] Admin live on Vercel (env vars set)  [ ] Razorpay test keys  [ ] APK on Drive (anyone with link)  [ ] GitHub repo public  [ ] Recording on Drive (anyone with link)  [ ] n8n workflow screenshots/run  [ ] Form submitted within 72 h
