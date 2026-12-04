"use client";

import { useEffect, useRef, useState } from "react";
import {
  addDoc,
  collection,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
} from "firebase/firestore";
import { Send, MessageSquare, Smartphone, Globe, Bot } from "lucide-react";
import { db } from "@/lib/firebase";
import type { ChatMessage, Platform } from "@/lib/types";

interface ChatPanelProps {
  workspaceId: string;
  userId: string;
  userName: string;
  demoMode: boolean;
}

const DEMO_MESSAGES: ChatMessage[] = [
  {
    id: "demo-1",
    text: "Welcome to ASIC-AI! Messages here sync in real time with the Kotlin Android app via Firestore.",
    senderId: "system",
    senderName: "ASIC-AI",
    senderPlatform: "agent",
    createdAt: new Date(),
  },
];

function PlatformBadge({ platform }: { platform: Platform }) {
  if (platform === "android") {
    return (
      <span className="inline-flex items-center gap-1 rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-medium text-emerald-300">
        <Smartphone className="h-3 w-3" /> Android
      </span>
    );
  }
  if (platform === "agent") {
    return (
      <span className="inline-flex items-center gap-1 rounded bg-violet-500/15 px-1.5 py-0.5 text-[10px] font-medium text-violet-300">
        <Bot className="h-3 w-3" /> Agent
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded bg-sky-500/15 px-1.5 py-0.5 text-[10px] font-medium text-sky-300">
      <Globe className="h-3 w-3" /> Web
    </span>
  );
}

export function ChatPanel({
  workspaceId,
  userId,
  userName,
  demoMode,
}: ChatPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>(
    demoMode ? DEMO_MESSAGES : []
  );
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (demoMode || !db) {
      setMessages(DEMO_MESSAGES);
      return;
    }

    const q = query(
      collection(db, "workspaces", workspaceId, "messages"),
      orderBy("createdAt", "asc"),
      limit(100)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const next: ChatMessage[] = snapshot.docs.map((doc) => {
        const data = doc.data();
        return {
          id: doc.id,
          text: String(data.text ?? ""),
          senderId: String(data.senderId ?? ""),
          senderName: String(data.senderName ?? "User"),
          senderPlatform: (data.senderPlatform as Platform) ?? "web",
          createdAt: data.createdAt?.toDate?.() ?? null,
        };
      });
      setMessages(next);
    });

    return () => unsubscribe();
  }, [workspaceId, demoMode]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || sending) return;

    if (demoMode || !db) {
      setMessages((prev) => [
        ...prev,
        {
          id: `local-${Date.now()}`,
          text: trimmed,
          senderId: userId,
          senderName: userName,
          senderPlatform: "web",
          createdAt: new Date(),
        },
      ]);
      setInput("");
      return;
    }

    setSending(true);
    try {
      await addDoc(collection(db, "workspaces", workspaceId, "messages"), {
        text: trimmed,
        senderId: userId,
        senderName: userName,
        senderPlatform: "web",
        createdAt: serverTimestamp(),
      });
      setInput("");
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="flex h-[560px] flex-col rounded-xl border border-zinc-800 bg-zinc-900/60">
      <header className="flex items-center justify-between border-b border-zinc-800 px-4 py-3">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-sky-400" />
          <h2 className="text-sm font-semibold text-zinc-100">
            Real-Time Chat
          </h2>
        </div>
        <span className="text-xs text-zinc-400">
          {demoMode ? "Local Preview" : `workspaces/${workspaceId}/messages`}
        </span>
      </header>

      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {messages.length === 0 ? (
          <p className="py-12 text-center text-sm text-zinc-500">
            No messages yet. Send the first message to sync with Android.
          </p>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className="rounded-lg border border-zinc-800/80 bg-zinc-950/60 p-3"
            >
              <div className="mb-1 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-zinc-200">
                    {msg.senderName}
                  </span>
                  <PlatformBadge platform={msg.senderPlatform} />
                </div>
                {msg.createdAt && (
                  <span className="text-[11px] text-zinc-500">
                    {msg.createdAt.toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                )}
              </div>
              <p className="whitespace-pre-wrap text-sm text-zinc-300">
                {msg.text}
              </p>
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>

      <form
        onSubmit={handleSend}
        className="flex items-center gap-2 border-t border-zinc-800 p-3"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Send a message..."
          className="flex-1 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:border-sky-500 focus:outline-none"
        />
        <button
          type="submit"
          disabled={!input.trim() || sending}
          className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-sky-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Send className="h-4 w-4" />
          Send
        </button>
      </form>
    </section>
  );
}
