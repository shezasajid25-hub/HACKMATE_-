"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Smile, Paperclip, Clock } from "lucide-react";
import { GlassCard, GlassCardContent } from "@/components/ui/glass-card";

export interface Message {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  content: string;
  createdAt: string;
  isEdited?: boolean;
}

interface TeamChatProps {
  teamId: string;
  currentUserId: string;
  messages: Message[];
  onSendMessage: (content: string) => Promise<void>;
  onLoadMore?: () => void;
  hasMore?: boolean;
}

export function TeamChat({
  teamId: _teamId,
  currentUserId,
  messages,
  onSendMessage,
  onLoadMore,
  hasMore = false,
}: TeamChatProps) {
  const [newMessage, setNewMessage] = React.useState("");
  const [sending, setSending] = React.useState(false);
  const messagesEndRef = React.useRef<HTMLDivElement>(null);
  const chatContainerRef = React.useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  React.useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || sending) return;

    setSending(true);
    try {
      await onSendMessage(newMessage.trim());
      setNewMessage("");
    } catch (error) {
      console.error("Failed to send message:", error);
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend(e);
    }
  };

  return (
    <GlassCard className="flex h-[600px] flex-col">
      <GlassCardContent className="flex flex-1 flex-col p-0">
        {/* Messages Container */}
        <div ref={chatContainerRef} className="flex-1 space-y-4 overflow-y-auto p-4">
          {hasMore && onLoadMore && (
            <button
              onClick={onLoadMore}
              className="w-full py-2 text-sm text-[var(--accent-purple)] transition-colors hover:text-[var(--accent-purple-light)]"
            >
              Load more messages
            </button>
          )}

          <AnimatePresence initial={false}>
            {messages.map((message, index) => {
              const isOwn = message.userId === currentUserId;
              const showAvatar = index === 0 || messages[index - 1].userId !== message.userId;

              return (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className={`flex gap-3 ${isOwn ? "flex-row-reverse" : "flex-row"}`}
                >
                  {/* Avatar */}
                  <div className="flex-shrink-0">
                    {showAvatar ? (
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[var(--accent-purple)] to-[var(--accent-teal)] text-sm font-bold text-white">
                        {message.userName.charAt(0).toUpperCase()}
                      </div>
                    ) : (
                      <div className="h-8 w-8" />
                    )}
                  </div>

                  {/* Message Content */}
                  <div
                    className={`max-w-[70%] flex-1 ${isOwn ? "items-end" : "items-start"} flex flex-col gap-1`}
                  >
                    {showAvatar && (
                      <div
                        className={`text-xs font-medium text-[var(--text-secondary)] ${isOwn ? "text-right" : "text-left"}`}
                      >
                        {isOwn ? "You" : message.userName}
                      </div>
                    )}
                    <div
                      className={`rounded-2xl px-4 py-2 ${
                        isOwn
                          ? "bg-gradient-to-r from-[var(--accent-purple)] to-[var(--accent-teal)] text-white"
                          : "bg-[var(--bg-secondary)] text-[var(--text-primary)]"
                      }`}
                    >
                      <p className="text-sm break-words whitespace-pre-wrap">{message.content}</p>
                    </div>
                    <div
                      className={`flex items-center gap-1 text-xs text-[var(--text-tertiary)] ${isOwn ? "flex-row-reverse" : "flex-row"}`}
                    >
                      <Clock className="h-3 w-3" />
                      <span>
                        {new Date(message.createdAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                      {message.isEdited && <span className="italic">(edited)</span>}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="border-t border-[var(--border-subtle)] p-4">
          <form onSubmit={handleSend} className="flex items-end gap-2">
            <div className="relative flex-1">
              <textarea
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type a message..."
                rows={1}
                className="w-full resize-none rounded-lg border border-[var(--border-default)] bg-[var(--bg-secondary)] px-4 py-3 pr-20 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:border-[var(--accent-purple)] focus:ring-2 focus:ring-[var(--accent-purple)]/20 focus:outline-none"
                style={{ maxHeight: "120px" }}
              />
              <div className="absolute right-2 bottom-2 flex items-center gap-1">
                <button
                  type="button"
                  className="rounded-lg p-2 text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-tertiary)]"
                  aria-label="Add emoji"
                >
                  <Smile className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  className="rounded-lg p-2 text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-tertiary)]"
                  aria-label="Attach file"
                >
                  <Paperclip className="h-4 w-4" />
                </button>
              </div>
            </div>
            <button
              type="submit"
              disabled={!newMessage.trim() || sending}
              className="flex-shrink-0 rounded-lg bg-gradient-to-r from-[var(--accent-purple)] to-[var(--accent-teal)] p-3 text-white transition-all hover:shadow-[var(--accent-purple)]/30 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
              aria-label="Send message"
            >
              <Send className="h-5 w-5" />
            </button>
          </form>
          <p className="mt-2 text-xs text-[var(--text-tertiary)]">
            Press Enter to send, Shift+Enter for new line
          </p>
        </div>
      </GlassCardContent>
    </GlassCard>
  );
}
