import { Conversation, Message } from "./types";

const STORAGE_KEY = "wish_ai_conversations";

export function loadConversations(): Conversation[] {
  if (typeof window === "undefined") return [];
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveConversations(conversations: Conversation[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations));
}

export function createConversation(): Conversation {
  return {
    id: generateId(),
    title: "Cuộc trò chuyện mới",
    messages: [],
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
}

export function createMessage(
  role: "user" | "assistant",
  content: string,
  imageUrl?: string
): Message {
  return {
    id: generateId(),
    role,
    content,
    timestamp: Date.now(),
    imageUrl,
  };
}

export function generateTitle(firstMessage: string): string {
  const cleaned = firstMessage.trim();
  if (cleaned.length <= 40) return cleaned;
  return cleaned.substring(0, 37) + "...";
}

function generateId(): string {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
}
