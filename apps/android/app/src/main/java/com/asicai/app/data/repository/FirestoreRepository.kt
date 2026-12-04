package com.asicai.app.data.repository

import com.asicai.app.data.model.ChatMessage
import com.asicai.app.data.model.TaskItem
import com.google.firebase.firestore.FieldValue
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.firestore.Query
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.callbackFlow
import kotlinx.coroutines.tasks.await

class FirestoreRepository(
    private val db: FirebaseFirestore = FirebaseFirestore.getInstance()
) {
    fun observeMessages(workspaceId: String): Flow<List<ChatMessage>> = callbackFlow {
        val registration = db.collection("workspaces")
            .document(workspaceId)
            .collection("messages")
            .orderBy("createdAt", Query.Direction.ASCENDING)
            .limit(100)
            .addSnapshotListener { snapshot, error ->
                if (error != null) {
                    close(error)
                    return@addSnapshotListener
                }
                val items = snapshot?.documents?.map { doc ->
                    ChatMessage(
                        id = doc.id,
                        text = doc.getString("text").orEmpty(),
                        senderId = doc.getString("senderId").orEmpty(),
                        senderName = doc.getString("senderName") ?: "User",
                        senderPlatform = doc.getString("senderPlatform") ?: "android",
                        createdAt = doc.getTimestamp("createdAt")
                    )
                }.orEmpty()
                trySend(items)
            }
        awaitClose { registration.remove() }
    }

    suspend fun sendMessage(
        workspaceId: String,
        senderId: String,
        senderName: String,
        text: String
    ) {
        val payload = hashMapOf(
            "text" to text.trim(),
            "senderId" to senderId,
            "senderName" to senderName,
            "senderPlatform" to "android",
            "createdAt" to FieldValue.serverTimestamp()
        )
        db.collection("workspaces")
            .document(workspaceId)
            .collection("messages")
            .add(payload)
            .await()
    }

    fun observeTasks(workspaceId: String): Flow<List<TaskItem>> = callbackFlow {
        val registration = db.collection("workspaces")
            .document(workspaceId)
            .collection("tasks")
            .orderBy("createdAt", Query.Direction.DESCENDING)
            .addSnapshotListener { snapshot, error ->
                if (error != null) {
                    close(error)
                    return@addSnapshotListener
                }
                val items = snapshot?.documents?.map { doc ->
                    TaskItem(
                        id = doc.id,
                        title = doc.getString("title").orEmpty(),
                        description = doc.getString("description"),
                        completed = doc.getBoolean("completed") ?: false,
                        priority = doc.getString("priority") ?: "medium",
                        createdBy = doc.getString("createdBy").orEmpty(),
                        createdAt = doc.getTimestamp("createdAt"),
                        updatedAt = doc.getTimestamp("updatedAt")
                    )
                }.orEmpty()
                trySend(items)
            }
        awaitClose { registration.remove() }
    }

    suspend fun addTask(
        workspaceId: String,
        createdBy: String,
        title: String,
        priority: String = "medium"
    ) {
        val payload = hashMapOf(
            "title" to title.trim(),
            "completed" to false,
            "priority" to priority,
            "createdBy" to createdBy,
            "createdAt" to FieldValue.serverTimestamp(),
            "updatedAt" to FieldValue.serverTimestamp()
        )
        db.collection("workspaces")
            .document(workspaceId)
            .collection("tasks")
            .add(payload)
            .await()
    }

    suspend fun toggleTask(workspaceId: String, taskId: String, completed: Boolean) {
        db.collection("workspaces")
            .document(workspaceId)
            .collection("tasks")
            .document(taskId)
            .update(
                mapOf(
                    "completed" to completed,
                    "updatedAt" to FieldValue.serverTimestamp()
                )
            )
            .await()
    }

    suspend fun deleteTask(workspaceId: String, taskId: String) {
        db.collection("workspaces")
            .document(workspaceId)
            .collection("tasks")
            .document(taskId)
            .delete()
            .await()
    }
}
