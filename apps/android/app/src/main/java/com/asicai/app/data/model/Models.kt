package com.asicai.app.data.model

import com.google.firebase.Timestamp

data class ChatMessage(
    val id: String = "",
    val text: String = "",
    val senderId: String = "",
    val senderName: String = "Android User",
    val senderPlatform: String = "android",
    val createdAt: Timestamp? = null
)

data class TaskItem(
    val id: String = "",
    val title: String = "",
    val description: String? = null,
    val completed: Boolean = false,
    val priority: String = "medium",
    val createdBy: String = "",
    val createdAt: Timestamp? = null,
    val updatedAt: Timestamp? = null
)

data class AuthSession(
    val uid: String,
    val displayName: String,
    val workspaceId: String,
    val scopes: List<String>
)
