# Setup Guide

## 1. Firebase & Firestore

1. Create a Firebase project in the [Firebase Console](https://console.firebase.google.com/).
2. Enable **Firestore Database** and **Authentication** (Anonymous sign-in for local dev + Custom Token support for Descope/Composio).
3. Register two apps in the Firebase project:
   - **Web App**: Copy the `NEXT_PUBLIC_FIREBASE_*` config values into `apps/web/.env.local`.
   - **Android App** (`com.asicai.app`): Download `google-services.json` and place it at `apps/android/app/google-services.json`.
4. Deploy Firestore rules and indexes from the repo root:
   ```bash
   firebase deploy --only firestore:rules,firestore:indexes
   ```

## 2. Web App (`apps/web`)

```bash
cd apps/web
cp .env.example .env.local
npm install
npm run dev
```

Open `http://localhost:3000`.

## 3. Android App (`apps/android`)

1. Open `apps/android` in **Android Studio** (Ladybug or newer).
2. Ensure `apps/android/app/google-services.json` is present (see `google-services.json.example`).
3. Optional: Set `ASIC_TOKEN_ENDPOINT` in `apps/android/app/build.gradle.kts` if pointing to a deployed Next.js backend (defaults to `http://10.0.2.2:3000/api/auth/firebase-token` for Android Emulator).
4. Sync Gradle and run the `app` configuration.
