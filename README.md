# FounderLens

AI-powered productivity operating system for pre-startup founders built with **Next.js 14 (App Router)**, **React**, **Tailwind CSS**, **Shadcn UI**, **Firebase Auth (Google & Microsoft OAuth)**, and **Cloud Firestore**, configured for one-click deployment on **Render**.

## 1. Configure Firebase Auth (Google & Microsoft) + Cloud Firestore

1. Create a free Firebase project at https://console.firebase.google.com/ and register a **Web App**.
2. Copy the Web App config into `.env.local` (see `.env.example`):
   ```bash
   cp .env.example .env.local
   ```
3. **Enable Google OAuth**:
   - Firebase Console → **Authentication → Sign-in method → Add new provider → Google** → Enable & Save.
4. **Enable Microsoft OAuth**:
   - In **Microsoft Entra admin center** (https://entra.microsoft.com) → **App registrations → New registration**:
     - Supported account types: *Accounts in any organizational directory and personal Microsoft accounts* (`common`).
     - Redirect URI (Web): copy the exact callback URL shown in Firebase Console (`https://<YOUR_PROJECT_ID>.firebaseapp.com/__/auth/handler`).
   - Copy the **Application (client) ID** and create a **Client Secret** under **Certificates & secrets**.
   - Paste both into Firebase Console → **Authentication → Sign-in method → Add new provider → Microsoft** → Enable & Save.
5. **Create Cloud Firestore & Apply Security Rules**:
   - Firebase Console → **Firestore Database → Create database** (Production mode).
   - Paste the contents of [`firestore.rules`](./firestore.rules) into the **Rules** tab and click **Publish**.
6. **Authorize your Render domain**:
   - After deploying on Render, add `<your-service>.onrender.com` under Firebase Console → **Authentication → Settings → Authorized domains**.

## 2. Run Locally

```bash
npm install
npm run dev
```

Without `.env.local`, FounderLens automatically runs in **Demo Auth Mode** so you can explore the full UI immediately. Once `NEXT_PUBLIC_FIREBASE_*` keys are set, real Google/Microsoft OAuth and `users/{uid}` Cloud Firestore persistence activate automatically.

## 3. Deploy to Render

1. Push this repository to GitHub.
2. In Render Dashboard → **New → Blueprint**, select this repo (`render.yaml` is auto-detected).
3. Enter your `NEXT_PUBLIC_FIREBASE_*` values when prompted and deploy.
