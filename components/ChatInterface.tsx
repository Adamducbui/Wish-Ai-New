"use client";

import { useEffect, useRef } from "react";
import { Conversation } from "@/lib/types";
import { createMessage, generateTitle } from "@/lib/storage";
import ChatMessage from "./ChatMessage";
import ChatInput from "./ChatInput";
import { useState } from "react";
import { PlusIcon } from "lucide-react";

interface ChatInterfaceProps {
  conversation: Conversation;
  onUpdate: (updated: Conversation) => void;
  onToggleSidebar: () => void;
  sidebarOpen: boolean;
}

export default function ChatInterface({
  conversation,
  onUpdate,
  onToggleSidebar,
  sidebarOpen,
}: ChatInterfaceProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Tự động scroll xuống tin mới nhất
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conversation.messages, isLoading]);

  const handleSend = async (userText: string) => {
    setError(null);

    // Thêm tin nhắn của user vào UI ngay lập tức
    const userMsg = createMessage("user", userText);
    const updatedMessages = [...conversation.messages, userMsg];

    // Cập nhật tiêu đề nếu đây là tin đầu tiên
    const newTitle =
      conversation.messages.length === 0
        ? generateTitle(userText)
        : conversation.title;

    const updatedConv: Conversation = {
      ...conversation,
      title: newTitle,
      messages: updatedMessages,
      updatedAt: Date.now(),
    };
    onUpdate(updatedConv);

    setIsLoading(true);

    try {
      // Chuẩn bị messages gửi lên API (chỉ gửi role + content)
      const apiMessages = updatedMessages.map(({ role, content }) => ({
        role,
        content,
      }));

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: apiMessages }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Lỗi không xác định");
      }

      // Thêm phản hồi AI vào conversation
      const aiMsg = createMessage("assistant", data.content);
      const finalConv: Conversation = {
        ...updatedConv,
        messages: [...updatedMessages, aiMsg],
        updatedAt: Date.now(),
      };
      onUpdate(finalConv);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Đã xảy ra lỗi, vui lòng thử lại.";
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      {/* Header */}
      <header className="flex items-center gap-3 border-b border-white/5 px-4 py-3">
        {!sidebarOpen && (
          <button
            onClick={onToggleSidebar}
            className="rounded-lg p-1.5 text-gray-400 hover:bg-white/10 hover:text-white"
            title="Hiện sidebar"
          >
            ☰
          </button>
        )}
        <h2 className="flex-1 truncate text-sm font-medium text-gray-300">
          {conversation.title}
        </h2>
        <span className="text-xs text-gray-500">
          {conversation.messages.length} tin nhắn
        </span>
      </header>

      {/* Khu vực tin nhắn */}
      <div className="flex-1 overflow-y-auto scrollbar-thin">
        {conversation.messages.length === 0 ? (
          <EmptyState onSend={handleSend} isLoading={isLoading} />
        ) : (
          <div className="mx-auto max-w-3xl py-4">
            {conversation.messages.map((msg) => (
              <ChatMessage key={msg.id} message={msg} />
            ))}

            {/* Loading indicator */}
            {isLoading && (
              <div className="flex animate-fade-in items-center gap-3 px-4 py-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-blue-500 text-sm">
                  ✨
                </div>
                <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-sm bg-aibubble px-4 py-3">
                  <span className="dot-1 h-2 w-2 rounded-full bg-gray-400" />
                  <span className="dot-2 h-2 w-2 rounded-full bg-gray-400" />
                  <span className="dot-3 h-2 w-2 rounded-full bg-gray-400" />
                </div>
              </div>
            )}

            {/* Thông báo lỗi */}
            {error && (
              <div className="mx-4 mb-2 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm text-red-400">
                ⚠️ {error}
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input */}
      <ChatInput onSend={handleSend} isLoading={isLoading} />
    </div>
  );
}

// Màn hình gợi ý khi chưa có tin nhắn
function EmptyState({
  onSend,
  isLoading,
}: {
  onSend: (msg: string) => void;
  isLoading: boolean;
}) {
  const suggestions = [
    "Giải thích cho tôi về trí tuệ nhân tạo",
    "Viết một đoạn code Python đơn giản",
    "Kể cho tôi một câu chuyện thú vị",
    "Giúp tôi học tiếng Anh qua hội thoại",
  ];

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 p-8">
      <div className="text-center">
        <div className="mb-3 text-5xl">✨</div>
        <h2 className="mb-1 text-xl font-semibold text-white">
          Tôi có thể giúp gì cho bạn?
        </h2>
        <p className="text-sm text-gray-500">Gõ câu hỏi hoặc chọn gợi ý bên dưới</p>
      </div>

      <div className="grid max-w-2xl grid-cols-1 gap-2 sm:grid-cols-2">
        {suggestions.map((s) => (
          <button
            key={s}
            onClick={() => !isLoading && onSend(s)}
            disabled={isLoading}
            className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-left text-sm text-gray-300 transition-colors hover:border-white/20 hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}
