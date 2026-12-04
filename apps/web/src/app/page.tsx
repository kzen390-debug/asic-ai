"use client";

import { useEffect, useState } from "react";
import { onAuthStateChanged, signInAnonymously, type User } from "firebase/auth";
import { ShieldCheck, Sparkles } from "lucide-react";
import { auth, isFirebaseConfigured } from "@/lib/firebase";
import { ChatPanel } from "@/components/ChatPanel";
import { TasksPanel } from "@/components/TasksPanel";

export default function HomePage() {
  const [workspaceId, setWorkspaceId] = useState("default");
  const [user, setUser] = useState<User | null>(null);
  const [authStatus, setAuthStatus] = useState("Initializing...");

  useEffect(() => {
    const firebaseAuth = auth;
    if (!isFirebaseConfigured || !firebaseAuth) {
      setAuthStatus("Local Preview (Firebase env vars not set)");
      return;
    }

    const unsubscribe = onAuthStateChanged(firebaseAuth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        setAuthStatus(`Connected (${currentUser.uid.slice(0, 8)})`);
        return;
      }

      try {
        await fetch("/api/auth/firebase-token", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ workspaceId }),
        });
        const cred = await signInAnonymously(firebaseAuth);
        setUser(cred.user);
        setAuthStatus(`Connected (${cred.user.uid.slice(0, 8)})`);
      } catch {
        setAuthStatus("Auth error — check Firebase Anonymous Auth");
      }
    });

    return () => unsubscribe();
  }, [workspaceId]);

  const demoMode = !isFirebaseConfigured || !user;

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-zinc-800 bg-zinc-900/60 px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-500/15 text-sky-400">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-zinc-100">ASIC-AI</h1>
            <p className="text-xs text-zinc-400">
              Web & Android Real-Time Chat + Tasks Sync
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-xs text-zinc-400">
            Workspace:
            <input
              type="text"
              value={workspaceId}
              onChange={(e) => setWorkspaceId(e.target.value || "default")}
              className="w-28 rounded-md border border-zinc-700 bg-zinc-950 px-2.5 py-1 text-xs text-zinc-100 focus:border-sky-500 focus:outline-none"
            />
          </label>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700 bg-zinc-950 px-3 py-1 text-xs text-zinc-300">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            {authStatus}
          </span>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ChatPanel
          workspaceId={workspaceId}
          userId={user?.uid ?? "preview-web-user"}
          userName={user?.displayName ?? "Web User"}
          demoMode={demoMode}
        />
        <TasksPanel
          workspaceId={workspaceId}
          userId={user?.uid ?? "preview-web-user"}
          demoMode={demoMode}
        />
      </div>
    </main>
  );
}
