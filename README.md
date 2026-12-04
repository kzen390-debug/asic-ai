# ASIC-AI Monorepo

Cross-platform AI workspace monorepo with real-time **Chat** and **Tasks** synchronized across **Web (Next.js)** and **Android (Kotlin + Jetpack Compose)** via **Firebase Firestore**, authenticated with **scoped auth through Composio & Descope**.

## Repository Structure

```text
asic-ai/
├── apps/
│   ├── web/                # Next.js (App Router, TypeScript, Tailwind CSS)
│   └── android/            # Kotlin Android (Jetpack Compose, Material 3, Gradle KTS)
├── docs/                   # Shared architecture, schema, auth, and setup docs
├── firebase.json           # Firebase CLI & Firestore config
├── firestore.rules         # Scoped Firestore security rules
└── firestore.indexes.json  # Composite indexes for chat & tasks queries
```

## First Working Release (v0.1.0)

- **Real-time Chat**: Sub-second message sync across `apps/web` and `apps/android` via Firestore `workspaces/{workspaceId}/messages`.
- **Real-time Tasks**: Shared task creation, completion toggles, and priority updates via Firestore `workspaces/{workspaceId}/tasks`.
- **Scoped Auth (Descope + Composio -> Firebase)**: Clients exchange a Descope/Composio-scoped session token at `/api/auth/firebase-token` for a Firebase Custom Token carrying `workspaceId` and `composioScopes` claims.

## Quick Start

1. Read [`docs/SETUP_GUIDE.md`](./docs/SETUP_GUIDE.md) to configure Firebase, Firestore, and Descope/Composio credentials.
2. Start the web app:
   ```bash
   cd apps/web
   cp .env.example .env.local
   npm install
   npm run dev
   ```
3. Open `apps/android` in Android Studio, copy `app/google-services.json.example` to `app/google-services.json` with your Firebase Android config, and run on an emulator or device.
