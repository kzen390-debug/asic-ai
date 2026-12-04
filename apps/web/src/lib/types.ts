export type Platform = "web" | "android" | "agent";
export type TaskPriority = "low" | "medium" | "high";

export interface ChatMessage {
  id: string;
  text: string;
  senderId: string;
  senderName: string;
  senderPlatform: Platform;
  createdAt: Date | null;
}

export interface TaskItem {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  priority: TaskPriority;
  createdBy: string;
  createdAt: Date | null;
  updatedAt: Date | null;
}
