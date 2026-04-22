"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Message } from "@/lib/types";
import { CopyIcon, CheckIcon } from "lucide-react";

interface ChatMessageProps {
  message: Message;
}

export default function ChatMessage({ message }: ChatMessageProps) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === "user";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback nếu clipboard API không hoạt động
      const el = document.createElement("textarea");
      el.value = message.content;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleCopyImage = async (url: string) => {
    try {
      const res = await fetch(url);
      const blob = await res.blob();
      await navigator.clipboard.write([
        new ClipboardItem({ [blob.type]: blob }),
      ]);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Nếu không copy được blob, mở ảnh trong tab mới
      window.open(url, "_blank");
    }
  };

  return (
    <div
      className={`group flex animate-slide-up gap-3 px-4 py-3 ${
        isUser ? "flex-row-reverse" : "flex-row"
      }`}
    >
      {/* Avatar */}
      <div
        className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-sm font-bold ${
          isUser
            ? "bg-accent text-white"
            : "bg-gradient-to-br from-purple-500 to-blue-500 text-white"
        }`}
      >
        {isUser ? "U" : "✨"}
      </div>

      {/* Nội dung tin nhắn */}
      <div
        className={`flex max-w-[75%] flex-col gap-1 ${
          isUser ? "items-end" : "items-start"
        }`}
      >
        <div
          className={`rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
            isUser
              ? "rounded-tr-sm bg-userbubble text-white"
              : "rounded-tl-sm bg-aibubble text-gray-100"
          }`}
        >
          {/* Nếu có ảnh */}
          {message.imageUrl && (
            <div className="mb-2">
              <img
                src={message.imageUrl}
                alt="AI generated"
                className="max-h-64 rounded-lg object-contain"
              />
              <button
                onClick={() => handleCopyImage(message.imageUrl!)}
                className="mt-1 flex items-center gap-1 text-xs text-gray-400 hover:text-white"
              >
                <CopyIcon size={11} />
                Copy ảnh
              </button>
            </div>
          )}

          {/* Nội dung text */}
          {isUser ? (
            <p className="whitespace-pre-wrap">{message.content}</p>
          ) : (
            <div className="markdown-content">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {message.content}
              </ReactMarkdown>
            </div>
          )}
        </div>

        {/* Nút copy + timestamp */}
        <div
          className={`flex items-center gap-2 opacity-0 transition-opacity group-hover:opacity-100 ${
            isUser ? "flex-row-reverse" : "flex-row"
          }`}
        >
          <button
            onClick={handleCopy}
            className="flex items-center gap-1 rounded px-1.5 py-0.5 text-xs text-gray-500 hover:bg-white/10 hover:text-gray-300"
            title="Copy tin nhắn"
          >
            {copied ? (
              <CheckIcon size={12} className="text-accent" />
            ) : (
              <CopyIcon size={12} />
            )}
            {copied ? "Đã copy!" : "Copy"}
          </button>
          <span className="text-xs text-gray-600">
            {new Date(message.timestamp).toLocaleTimeString("vi-VN", {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>
        </div>
      </div>
    </div>
  );
}
