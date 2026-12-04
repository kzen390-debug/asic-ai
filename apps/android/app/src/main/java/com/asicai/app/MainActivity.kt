package com.asicai.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Tab
import androidx.compose.material3.TabRow
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.lifecycle.viewmodel.compose.viewModel
import com.asicai.app.ui.MainViewModel
import com.asicai.app.ui.screens.ChatScreen
import com.asicai.app.ui.screens.TasksScreen
import com.asicai.app.ui.theme.AsicAiTheme

class MainActivity : ComponentActivity() {
    @OptIn(ExperimentalMaterial3Api::class)
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            AsicAiTheme {
                val vm: MainViewModel = viewModel()
                val messages by vm.messages.collectAsState()
                val tasks by vm.tasks.collectAsState()
                val status by vm.status.collectAsState()
                var selectedTab by remember { mutableIntStateOf(0) }

                Scaffold(
                    topBar = {
                        TopAppBar(
                            title = { Text("ASIC-AI • $status") }
                        )
                    }
                ) { padding ->
                    Column(modifier = Modifier.padding(padding)) {
                        TabRow(selectedTabIndex = selectedTab) {
                            Tab(
                                selected = selectedTab == 0,
                                onClick = { selectedTab = 0 },
                                text = { Text("Chat") }
                            )
                            Tab(
                                selected = selectedTab == 1,
                                onClick = { selectedTab = 1 },
                                text = { Text("Tasks (${tasks.count { !it.completed }})") }
                            )
                        }

                        if (selectedTab == 0) {
                            ChatScreen(
                                messages = messages,
                                onSendMessage = vm::sendMessage
                            )
                        } else {
                            TasksScreen(
                                tasks = tasks,
                                onAddTask = { title -> vm.addTask(title) },
                                onToggleTask = vm::toggleTask,
                                onDeleteTask = vm::deleteTask
                            )
                        }
                    }
                }
            }
        }
    }
}
