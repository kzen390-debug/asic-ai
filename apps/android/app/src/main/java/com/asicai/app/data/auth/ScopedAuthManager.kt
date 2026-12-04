package com.asicai.app.data.auth

import com.asicai.app.data.model.AuthSession
import com.google.firebase.auth.FirebaseAuth
import kotlinx.coroutines.tasks.await

/**
 * Handles Firebase authentication using either a Descope/Composio-scoped custom token
 * or Anonymous Auth during local development.
 */
class ScopedAuthManager(
    private val auth: FirebaseAuth = FirebaseAuth.getInstance()
) {
    suspend fun ensureSignedIn(
        workspaceId: String = "default",
        customToken: String? = null
    ): AuthSession {
        val currentUser = auth.currentUser
        val user = when {
            currentUser != null -> currentUser
            !customToken.isNullOrBlank() -> auth.signInWithCustomToken(customToken).await().user
            else -> auth.signInAnonymously().await().user
        } ?: error("Firebase authentication failed")

        return AuthSession(
            uid = user.uid,
            displayName = user.displayName ?: "Android User",
            workspaceId = workspaceId,
            scopes = listOf("chat:read", "chat:write", "tasks:read", "tasks:write")
        )
    }
}
