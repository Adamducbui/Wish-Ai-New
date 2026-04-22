"use client";

import { useState, useCallback, useEffect } from "react";
import Sidebar from "@/components/Sidebar";
import ChatInterface from "@/components/ChatInterface";
import { Conversation } from "@/lib/types";
import {
  loadConversations,
  saveConversations,
  createConversation,
} from "@/lib/storage";

export default function Home() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Load từ localStorage sau khi mount (tránh hydration mismatch)
  useEffect(() => {
    const saved = loadConversations();
    setConversations(saved);
    if (saved.length > 0) setActiveId(saved[0].id);
  }, []);

  const activeConversation = conversations.find((c) => c.id === activeId) ?? null;

  const handleNewChat = useCallback(() => {
    const newConv = createConversation();
    setConversations((prev) => {
      const updated = [newConv, ...prev];
      saveConversations(updated);
      return updated;
    });
    setActiveId(newConv.id);
  }, []);

  const handleSelectChat = useCallback((id: string) => {
    setActiveId(id);
  }, []);

  const handleDeleteChat = useCallback(
    (id: string) => {
      setConversations((prev) => {
        const updated = prev.filter((c) => c.id !== id);
        saveConversations(updated);
        return updated;
      });
      if (activeId === id) {
        const remaining = conversations.filter((c) => c.id !== id);
        setActiveId(remaining.length > 0 ? remaining[0].id : null);
      }
    },
    [activeId, conversations]
  );

  const handleUpdateConversation = useCallback((updated: Conversation) => {
    setConversations((prev) => {
      const newList = prev.map((c) => (c.id === updated.id ? updated : c));
      saveConversations(newList);
      return newList;
    });
  }, []);

  const handleRenameChat = useCallback((id: string, newTitle: string) => {
    setConversations((prev) => {
      const newList = prev.map((c) =>
        c.id === id ? { ...c, title: newTitle, updatedAt: Date.now() } : c
      );
      saveConversations(newList);
      return newList;
    });
  }, []);

  return (
    <div className="flex h-screen overflow-hidden bg-chatbg">
      {/* Sidebar */}
      <Sidebar
        conversations={conversations}
        activeId={activeId}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen((v) => !v)}
        onNewChat={handleNewChat}
        onSelectChat={handleSelectChat}
        onDeleteChat={handleDeleteChat}
        onRenameChat={handleRenameChat}
      />

      {/* Khu vực chat chính */}
      <main className="flex flex-1 flex-col overflow-hidden">
        {activeConversation ? (
          <ChatInterface
            key={activeConversation.id}
            conversation={activeConversation}
            onUpdate={handleUpdateConversation}
            onToggleSidebar={() => setSidebarOpen((v) => !v)}
            sidebarOpen={sidebarOpen}
          />
        ) : (
          <WelcomeScreen
            onNewChat={handleNewChat}
            onToggleSidebar={() => setSidebarOpen((v) => !v)}
            sidebarOpen={sidebarOpen}
          />
        )}
      </main>
    </div>
  );
}

function WelcomeScreen({
  onNewChat,
  onToggleSidebar,
  sidebarOpen,
}: {
  onNewChat: () => void;
  onToggleSidebar: () => void;
  sidebarOpen: boolean;
}) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 p-8">
      {!sidebarOpen && (
        <button
          onClick={onToggleSidebar}
          className="absolute left-4 top-4 rounded-lg p-2 text-gray-400 hover:bg-white/10 hover:text-white"
        >
          ☰
        </button>
      )}
      <div className="text-center">
        <div className="mb-4 text-6xl">✨</div>
        <h1 className="mb-2 text-3xl font-bold text-white">Wish AI</h1>
        <p className="text-gray-400">Trợ lý thông minh của bạn</p>
      </div>
      <button
        onClick={onNewChat}
        className="rounded-xl bg-accent px-6 py-3 font-medium text-white transition-all hover:bg-accent/80 active:scale-95"
      >
        Bắt đầu trò chuyện mới
      </button>
    </div>
  );
}
