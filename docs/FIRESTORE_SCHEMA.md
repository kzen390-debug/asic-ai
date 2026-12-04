# Firestore Schema & Security Rules

All clients read and write against the same Firestore paths so Web and Android stay in sync in real time.

## Collections

### 1. `workspaces/{workspaceId}/messages/{messageId}`

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `text` | `string` | Yes | 1–4000 characters |
| `senderId` | `string` | Yes | Must match `request.auth.uid` |
| `senderName` | `string` | Yes | Display name or email |
| `senderPlatform` | `string` | Yes | `"web"`, `"android"`, or `"agent"` |
| `createdAt` | `timestamp` | Yes | `serverTimestamp()` |

### 2. `workspaces/{workspaceId}/tasks/{taskId}`

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `title` | `string` | Yes | Task summary |
| `description` | `string` | No | Optional notes |
| `completed` | `boolean` | Yes | Completion state |
| `priority` | `string` | Yes | `"low"`, `"medium"`, or `"high"` |
| `createdBy` | `string` | Yes | Must match `request.auth.uid` |
| `createdAt` | `timestamp` | Yes | `serverTimestamp()` |
| `updatedAt` | `timestamp` | Yes | `serverTimestamp()` |

## Deploying Rules & Indexes

```bash
firebase deploy --only firestore:rules,firestore:indexes
```
