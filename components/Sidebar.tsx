"use client";

import { useState, useRef, useEffect, KeyboardEvent } from "react";
import { Conversation } from "@/lib/types";
import {
  PlusIcon,
  MessageSquareIcon,
  TrashIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  PencilIcon,
  CheckIcon,
  XIcon,
} from "lucide-react";

interface SidebarProps {
  conversations: Conversation[];
  activeId: string | null;
  isOpen: boolean;
  onToggle: () => void;
  onNewChat: () => void;
  onSelectChat: (id: string) => void;
  onDeleteChat: (id: string) => void;
  onRenameChat: (id: string, newTitle: string) => void;
}

export default function Sidebar({
  conversations,
  activeId,
  isOpen,
  onToggle,
  onNewChat,
  onSelectChat,
  onDeleteChat,
  onRenameChat,
}: SidebarProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus input khi bắt đầu chỉnh sửa
  useEffect(() => {
    if (editingId) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [editingId]);

  const startEdit = (conv: Conversation) => {
    setEditingId(conv.id);
    setEditValue(conv.title);
  };

  const commitEdit = () => {
    if (!editingId) return;
    const trimmed = editValue.trim();
    if (trimmed) {
      onRenameChat(editingId, trimmed);
    }
    setEditingId(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditValue("");
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") commitEdit();
    if (e.key === "Escape") cancelEdit();
  };

  return (
    <>
      <aside
        className={`flex flex-col bg-sidebar transition-all duration-300 ${
          isOpen ? "w-64" : "w-0"
        } overflow-hidden flex-shrink-0`}
      >
        <div className="flex h-full w-64 flex-col">
          {/* Header */}
          <div className="flex items-center justify-between p-3">
            <span className="font-semibold text-white">✨ Wish AI</span>
            <button
              onClick={onToggle}
              className="rounded-lg p-1.5 text-gray-400 hover:bg-white/10 hover:text-white"
              title="Ẩn sidebar"
            >
              <ChevronLeftIcon size={18} />
            </button>
          </div>

          {/* Nút tạo chat mới */}
          <div className="px-3 pb-2">
            <button
              onClick={onNewChat}
              className="flex w-full items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm text-gray-300 hover:bg-white/10 hover:text-white transition-colors"
            >
              <PlusIcon size={16} />
              Cuộc trò chuyện mới
            </button>
          </div>

          {/* Danh sách conversations */}
          <div className="flex-1 overflow-y-auto scrollbar-thin px-2 pb-4">
            {conversations.length === 0 ? (
              <p className="px-2 py-4 text-center text-xs text-gray-500">
                Chưa có cuộc trò chuyện nào
              </p>
            ) : (
              <div className="space-y-0.5">
                {conversations.map((conv) => (
                  <div
                    key={conv.id}
                    className="relative"
                    onMouseEnter={() => setHoveredId(conv.id)}
                    onMouseLeave={() => setHoveredId(null)}
                  >
                    {editingId === conv.id ? (
                      /* --- Chế độ chỉnh sửa tên --- */
                      <div className="flex items-center gap-1 rounded-lg bg-white/15 px-2 py-1.5">
                        <MessageSquareIcon size={14} className="flex-shrink-0 text-gray-400" />
                        <input
                          ref={inputRef}
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          onKeyDown={handleKeyDown}
                          onBlur={commitEdit}
                          maxLength={60}
                          className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder-gray-500"
                        />
                        <button
                          onMouseDown={(e) => { e.preventDefault(); commitEdit(); }}
                          className="flex-shrink-0 rounded p-0.5 text-accent hover:bg-accent/20"
                          title="Lưu"
                        >
                          <CheckIcon size={13} />
                        </button>
                        <button
                          onMouseDown={(e) => { e.preventDefault(); cancelEdit(); }}
                          className="flex-shrink-0 rounded p-0.5 text-gray-500 hover:bg-white/10 hover:text-gray-300"
                          title="Hủy"
                        >
                          <XIcon size={13} />
                        </button>
                      </div>
                    ) : (
                      /* --- Chế độ xem thường --- */
                      <>
                        <button
                          onClick={() => onSelectChat(conv.id)}
                          onDoubleClick={() => startEdit(conv)}
                          className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                            activeId === conv.id
                              ? "bg-white/15 text-white"
                              : "text-gray-400 hover:bg-white/8 hover:text-gray-200"
                          }`}
                        >
                          <MessageSquareIcon size={14} className="flex-shrink-0" />
                          <span className="truncate">{conv.title}</span>
                        </button>

                        {/* Nút rename + xóa hiện khi hover */}
                        {hoveredId === conv.id && (
                          <div className="absolute right-1 top-1/2 flex -translate-y-1/2 items-center gap-0.5">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                startEdit(conv);
                              }}
                              className="rounded p-1 text-gray-500 hover:bg-white/10 hover:text-gray-300"
                              title="Đổi tên"
                            >
                              <PencilIcon size={13} />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onDeleteChat(conv.id);
                              }}
                              className="rounded p-1 text-gray-500 hover:bg-red-500/20 hover:text-red-400"
                              title="Xóa"
                            >
                              <TrashIcon size={13} />
                            </button>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </aside>

      {!isOpen && (
        <button
          onClick={onToggle}
          className="absolute left-2 top-2 z-10 rounded-lg p-2 text-gray-400 hover:bg-white/10 hover:text-white"
          title="Hiện sidebar"
        >
          <ChevronRightIcon size={18} />
        </button>
      )}
    </>
  );
}
