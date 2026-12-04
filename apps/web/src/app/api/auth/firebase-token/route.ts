import { NextRequest, NextResponse } from "next/server";

const DEFAULT_SCOPES = [
  "chat:read",
  "chat:write",
  "tasks:read",
  "tasks:write",
];

/**
 * Exchanges a Descope session JWT or Composio-scoped token for a Firebase Custom Token.
 *
 * In production, verify the Descope JWT against Descope's JWKS endpoint
 * (`https://api.descope.com/{projectId}/.well-known/jwks.json`) and mint the
 * Firebase custom token using `firebase-admin` with `{ workspaceId, composioScopes }`.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const workspaceId =
      typeof body.workspaceId === "string" && body.workspaceId.trim()
        ? body.workspaceId.trim()
        : "default";
    const requestedScopes = Array.isArray(body.scopes)
      ? body.scopes.filter((s: unknown): s is string => typeof s === "string")
      : DEFAULT_SCOPES;

    const descopeProjectId = process.env.NEXT_PUBLIC_DESCOPE_PROJECT_ID;
    const hasAdminCreds = Boolean(
      process.env.FIREBASE_PROJECT_ID &&
        process.env.FIREBASE_CLIENT_EMAIL &&
        process.env.FIREBASE_PRIVATE_KEY
    );

    if (!hasAdminCreds) {
      return NextResponse.json(
        {
          configured: false,
          mode: "anonymous-fallback",
          workspaceId,
          scopes: requestedScopes,
          descopeProjectId: descopeProjectId ?? null,
          message:
            "Firebase Admin credentials are not configured yet. Use Anonymous Auth or add FIREBASE_* env vars.",
        },
        { status: 200 }
      );
    }

    // Placeholder hook for firebase-admin custom token minting once service account is wired.
    return NextResponse.json(
      {
        configured: true,
        workspaceId,
        scopes: requestedScopes,
        message:
          "Install firebase-admin and verify Descope JWT to mint customToken.",
      },
      { status: 501 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to process token",
      },
      { status: 400 }
    );
  }
}
