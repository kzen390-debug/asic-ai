"use client";

import { useEffect, useState } from "react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { CheckCircle2, Circle, ListTodo, Plus, Trash2 } from "lucide-react";
import { db } from "@/lib/firebase";
import type { TaskItem, TaskPriority } from "@/lib/types";

interface TasksPanelProps {
  workspaceId: string;
  userId: string;
  demoMode: boolean;
}

const DEMO_TASKS: TaskItem[] = [
  {
    id: "demo-task-1",
    title: "Connect Firebase Web & Android apps",
    completed: false,
    priority: "high",
    createdBy: "system",
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "demo-task-2",
    title: "Verify Descope/Composio scoped auth token",
    completed: true,
    priority: "medium",
    createdBy: "system",
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

const PRIORITY_STYLES: Record<TaskPriority, string> = {
  low: "bg-zinc-700/40 text-zinc-300",
  medium: "bg-amber-500/15 text-amber-300",
  high: "bg-rose-500/15 text-rose-300",
};

export function TasksPanel({ workspaceId, userId, demoMode }: TasksPanelProps) {
  const [tasks, setTasks] = useState<TaskItem[]>(demoMode ? DEMO_TASKS : []);
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("medium");

  useEffect(() => {
    if (demoMode || !db) {
      setTasks(DEMO_TASKS);
      return;
    }

    const q = query(
      collection(db, "workspaces", workspaceId, "tasks"),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const next: TaskItem[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          title: String(data.title ?? ""),
          description: data.description ? String(data.description) : undefined,
          completed: Boolean(data.completed),
          priority: (data.priority as TaskPriority) ?? "medium",
          createdBy: String(data.createdBy ?? ""),
          createdAt: data.createdAt?.toDate?.() ?? null,
          updatedAt: data.updatedAt?.toDate?.() ?? null,
        };
      });
      setTasks(next);
    });

    return () => unsubscribe();
  }, [workspaceId, demoMode]);

  async function handleAddTask(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;

    if (demoMode || !db) {
      setTasks((prev) => [
        {
          id: `local-${Date.now()}`,
          title: trimmed,
          completed: false,
          priority,
          createdBy: userId,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        ...prev,
      ]);
      setTitle("");
      return;
    }

    await addDoc(collection(db, "workspaces", workspaceId, "tasks"), {
      title: trimmed,
      completed: false,
      priority,
      createdBy: userId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    setTitle("");
  }

  async function toggleTask(task: TaskItem) {
    if (demoMode || !db) {
      setTasks((prev) =>
        prev.map((t) =>
          t.id === task.id ? { ...t, completed: !t.completed } : t
        )
      );
      return;
    }

    await updateDoc(doc(db, "workspaces", workspaceId, "tasks", task.id), {
      completed: !task.completed,
      updatedAt: serverTimestamp(),
    });
  }

  async function removeTask(taskId: string) {
    if (demoMode || !db) {
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
      return;
    }

    await deleteDoc(doc(db, "workspaces", workspaceId, "tasks", taskId));
  }

  return (
    <section className="flex h-[560px] flex-col rounded-xl border border-zinc-800 bg-zinc-900/60">
      <header className="flex items-center justify-between border-b border-zinc-800 px-4 py-3">
        <div className="flex items-center gap-2">
          <ListTodo className="h-4 w-4 text-emerald-400" />
          <h2 className="text-sm font-semibold text-zinc-100">
            Real-Time Tasks
          </h2>
        </div>
        <span className="text-xs text-zinc-400">
          {tasks.filter((t) => !t.completed).length} open
        </span>
      </header>

      <form
        onSubmit={handleAddTask}
        className="flex items-center gap-2 border-b border-zinc-800 p-3"
      >
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add a shared task..."
          className="flex-1 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:border-emerald-500 focus:outline-none"
        />
        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value as TaskPriority)}
          className="rounded-lg border border-zinc-700 bg-zinc-950 px-2.5 py-2 text-xs text-zinc-200 focus:outline-none"
        >
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
        <button
          type="submit"
          disabled={!title.trim()}
          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus className="h-4 w-4" />
          Add
        </button>
      </form>

      <div className="flex-1 space-y-2 overflow-y-auto p-4">
        {tasks.length === 0 ? (
          <p className="py-12 text-center text-sm text-zinc-500">
            No tasks yet. Create one to sync across Web and Android.
          </p>
        ) : (
          tasks.map((task) => (
            <div
              key={task.id}
              className="flex items-center justify-between gap-3 rounded-lg border border-zinc-800/80 bg-zinc-950/60 px-3 py-2.5"
            >
              <button
                type="button"
                onClick={() => toggleTask(task)}
                className="flex flex-1 items-center gap-2.5 text-left"
              >
                {task.completed ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                ) : (
                  <Circle className="h-4 w-4 shrink-0 text-zinc-500" />
                )}
                <span
                  className={`text-sm ${
                    task.completed
                      ? "text-zinc-500 line-through"
                      : "text-zinc-200"
                  }`}
                >
                  {task.title}
                </span>
              </button>

              <div className="flex items-center gap-2">
                <span
                  className={`rounded px-2 py-0.5 text-[10px] font-medium uppercase ${
                    PRIORITY_STYLES[task.priority]
                  }`}
                >
                  {task.priority}
                </span>
                <button
                  type="button"
                  onClick={() => removeTask(task.id)}
                  aria-label="Delete task"
                  className="rounded p-1 text-zinc-500 transition hover:bg-zinc-800 hover:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
