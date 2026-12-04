# Architecture Overview

ASIC-AI is built around a **single-source-of-truth Firestore backend** shared between Next.js (`apps/web`) and Kotlin Android (`apps/android`).

## High-Level Flow

```text
+-------------------+       Descope / Composio Token       +----------------------------------+
|   apps/web        | -----------------------------------> | Next.js API Route                |
|   (Next.js 15)    | <----------------------------------- | /api/auth/firebase-token         |
+-------------------+       Firebase Custom Token          | (Mints scoped UID & claims)      |
         |                                                 +----------------------------------+
         | onSnapshot() / addDoc()                                          ^
         v                                                                  |
+------------------------------------+                                      |
|         Firebase Firestore         |                                      |
|  workspaces/{id}/messages          |                                      |
|  workspaces/{id}/tasks             |                                      |
+------------------------------------+                                      |
         ^                                                                  |
         | addSnapshotListener() / add()                                    |
+-------------------+       Descope / Composio Token                        |
|   apps/android    | ------------------------------------------------------+
|   (Kotlin/Compose)| <----------------------------------- Firebase Custom Token
+-------------------+
```

## Release 0.1.0 Scope

1. **Real-Time Chat**: Both platforms subscribe to `workspaces/{workspaceId}/messages` ordered by `createdAt ASC` and tag outgoing messages with `senderPlatform` (`"web"` or `"android"`).
2. **Real-Time Tasks**: Both platforms subscribe to `workspaces/{workspaceId}/tasks` ordered by `createdAt DESC`, supporting create, toggle completion, priority (`low` / `medium` / `high`), and delete.
3. **Scoped Auth**: Custom token claims (`workspaceId`, `composioScopes`) enforce least-privilege access in `firestore.rules`.
