# Scoped Auth: Descope + Composio -> Firebase

ASIC-AI separates **identity & tool scoping** (Descope + Composio) from **real-time data sync** (Firebase Auth + Firestore).

## How Token Exchange Works

1. User authenticates via **Descope** (or an agent/session holds a **Composio** connected-account token).
2. The client (`apps/web` or `apps/android`) calls `POST /api/auth/firebase-token` with:
   - `sessionToken` (Descope session JWT or Composio auth token)
   - `workspaceId` (target workspace, defaults to `"default"`)
   - `requestedScopes` (e.g. `["chat:read", "chat:write", "tasks:read", "tasks:write"]`)
3. The server validates the token (via Descope Project ID / JWKS when configured) and uses `firebase-admin` to mint a **Firebase Custom Token** with custom claims:
   ```json
   {
     "workspaceId": "default",
     "composioScopes": ["chat:read", "chat:write", "tasks:read", "tasks:write"],
     "provider": "descope-composio"
   }
   ```
4. Both `apps/web` (`signInWithCustomToken`) and `apps/android` (`auth.signInWithCustomToken(token)`) authenticate to Firebase using that scoped token.

## Local Development Mode

If `FIREBASE_ADMIN_PRIVATE_KEY` is not yet configured in `.env.local`, `/api/auth/firebase-token` returns a structured `200` fallback status, and the UI offers **Firebase Anonymous Auth** (or local preview mode) so you can test the interface immediately before wiring production keys.
