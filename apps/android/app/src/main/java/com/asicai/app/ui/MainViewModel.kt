package com.asicai.app.ui

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.asicai.app.data.auth.ScopedAuthManager
import com.asicai.app.data.model.AuthSession
import com.asicai.app.data.model.ChatMessage
import com.asicai.app.data.model.TaskItem
import com.asicai.app.data.repository.FirestoreRepository
import kotlinx.coroutines.Job
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.launch

class MainViewModel(
    private val authManager: ScopedAuthManager = ScopedAuthManager(),
    private val repository: FirestoreRepository = FirestoreRepository()
) : ViewModel() {

    private val _session = MutableStateFlow<AuthSession?>(null)
    val session: StateFlow<AuthSession?> = _session.asStateFlow()

    private val _messages = MutableStateFlow<List<ChatMessage>>(emptyList())
    val messages: StateFlow<List<ChatMessage>> = _messages.asStateFlow()

    private val _tasks = MutableStateFlow<List<TaskItem>>(emptyList())
    val tasks: StateFlow<List<TaskItem>> = _tasks.asStateFlow()

    private val _status = MutableStateFlow("Connecting...")
    val status: StateFlow<String> = _status.asStateFlow()

    private var syncJob: Job? = null

    init {
        connect("default")
    }

    fun connect(workspaceId: String) {
        syncJob?.cancel()
        syncJob = viewModelScope.launch {
            runCatching {
                val authSession = authManager.ensureSignedIn(workspaceId = workspaceId)
                _session.value = authSession
                _status.value = "Connected (${authSession.uid.take(8)})"

                launch {
                    repository.observeMessages(workspaceId)
                        .catch { _status.value = "Chat sync error: ${it.message}" }
                        .collect { _messages.value = it }
                }
                launch {
                    repository.observeTasks(workspaceId)
                        .catch { _status.value = "Task sync error: ${it.message}" }
                        .collect { _tasks.value = it }
                }
            }.onFailure {
                _status.value = "Offline / configure google-services.json"
            }
        }
    }

    fun sendMessage(text: String) {
        val active = _session.value ?: return
        if (text.isBlank()) return
        viewModelScope.launch {
            repository.sendMessage(
                workspaceId = active.workspaceId,
                senderId = active.uid,
                senderName = active.displayName,
                text = text
            )
        }
    }

    fun addTask(title: String, priority: String = "medium") {
        val active = _session.value ?: return
        if (title.isBlank()) return
        viewModelScope.launch {
            repository.addTask(
                workspaceId = active.workspaceId,
                createdBy = active.uid,
                title = title,
                priority = priority
            )
        }
    }

    fun toggleTask(task: TaskItem) {
        val active = _session.value ?: return
        viewModelScope.launch {
            repository.toggleTask(active.workspaceId, task.id, !task.completed)
        }
    }

    fun deleteTask(taskId: String) {
        val active = _session.value ?: return
        viewModelScope.launch {
            repository.deleteTask(active.workspaceId, taskId)
        }
    }
}
