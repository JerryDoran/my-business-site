"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { useChat } from "@ai-sdk/react";
import { motion, AnimatePresence, MotionConfig } from "framer-motion";
import { ArrowUp, ChevronDown, MessageCircle, Square, X } from "lucide-react";

import logo from "@/assets/icon.png";
import {
  AssistantMessage,
  ThinkingMessage,
  UserMessage,
} from "@/components/chat-message";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const SUGGESTED_QUESTIONS = [
  "How much does a basic website cost?",
  "What comes with an advanced website?",
  "Can you build a custom app for my business?",
];

export default function Chat() {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [showChatIcon, setShowChatIcon] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const isAtBottomRef = useRef(true);

  const {
    messages,
    input,
    handleInputChange,
    handleSubmit,
    append,
    status,
    stop,
    reload,
    error,
  } = useChat({ api: "/api/gemini" });

  const isLoading = status === "submitted" || status === "streaming";
  const lastMessage = messages[messages.length - 1];
  const isWaitingForReply =
    isLoading && !(lastMessage?.role === "assistant" && lastMessage.content);

  // Make chatbot visible
  useEffect(() => {
    function handleScroll() {
      if (window.scrollY > 200) {
        setShowChatIcon(true);
      } else {
        setShowChatIcon(false);
        setIsChatOpen(false);
      }
    }
    handleScroll();

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  function toggleChat() {
    setIsChatOpen(!isChatOpen);
  }

  function handleMessagesScroll(event: React.UIEvent<HTMLDivElement>) {
    const { scrollHeight, scrollTop, clientHeight } = event.currentTarget;
    isAtBottomRef.current = scrollHeight - scrollTop - clientHeight < 48;
  }

  // Follow the reply as it streams, unless the visitor has scrolled up to read
  useEffect(() => {
    if (scrollRef.current && isAtBottomRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, status, isChatOpen]);

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isLoading || !input.trim()) return;
    isAtBottomRef.current = true;
    handleSubmit(event);
  }

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {showChatIcon && (
          <motion.div
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-4 right-4 z-50"
          >
            <Button
              onClick={toggleChat}
              size="icon"
              aria-label={isChatOpen ? "Close chat" : "Open chat"}
              aria-expanded={isChatOpen}
              className="size-12 rounded-full shadow-lg shadow-black/40 focus-visible:ring-2 focus-visible:ring-violet-300"
            >
              {isChatOpen ? (
                <ChevronDown className="size-6" />
              ) : (
                <MessageCircle className="size-6" />
              )}
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {isChatOpen && (
          <motion.div
            role="dialog"
            aria-label="Chat with TheWebArchitech AI"
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="fixed bottom-20 right-4 z-50 flex h-[min(620px,calc(100dvh-7rem))] w-[calc(100vw-2rem)] origin-bottom-right flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0d0f22] text-white shadow-2xl shadow-black/60 sm:w-[440px]"
          >
            <div className="flex items-center justify-between border-b border-white/10 py-3 pl-5 pr-3">
              <h2 className="text-sm font-semibold">TheWebArchitech AI</h2>
              <Button
                onClick={toggleChat}
                size="icon"
                variant="ghost"
                className="size-8 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="size-4" />
                <span className="sr-only">Close chat</span>
              </Button>
            </div>

            <div
              ref={scrollRef}
              onScroll={handleMessagesScroll}
              className="flex flex-1 flex-col gap-6 overflow-y-auto overscroll-contain px-5 py-5 [scrollbar-color:rgba(255,255,255,0.15)_transparent] [scrollbar-width:thin]"
            >
              {messages.length === 0 && (
                <div className="mt-auto">
                  <Image src={logo} alt="" width={36} height={36} />
                  <p className="heading-gradient mt-5 text-2xl font-semibold tracking-tight">
                    What would you like to build?
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-400">
                    Ask about services, pricing or how a project works.
                  </p>
                  <div className="mt-6 flex flex-col gap-2">
                    {SUGGESTED_QUESTIONS.map((question) => (
                      <button
                        key={question}
                        type="button"
                        onClick={() =>
                          append({ role: "user", content: question })
                        }
                        className="rounded-xl border border-white/10 px-4 py-3 text-left text-sm text-slate-200 transition-colors hover:border-violet-400/50 hover:bg-violet-400/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
                      >
                        {question}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((message) => {
                if (message.role === "user") {
                  return (
                    <UserMessage key={message.id} content={message.content} />
                  );
                }
                if (!message.content) return null;
                return (
                  <AssistantMessage
                    key={message.id}
                    content={message.content}
                    isStreaming={isLoading && message === lastMessage}
                  />
                );
              })}

              {isWaitingForReply && <ThinkingMessage />}

              {error && (
                <div
                  role="alert"
                  className="flex items-center justify-between gap-3 rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-200"
                >
                  <p>The reply didn’t come through.</p>
                  <button
                    className="shrink-0 font-medium text-white underline underline-offset-4"
                    type="button"
                    onClick={() => reload()}
                  >
                    Try again
                  </button>
                </div>
              )}
            </div>

            <form onSubmit={onSubmit} className="px-4 pb-4 pt-2">
              <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 p-1.5 pl-4 transition-colors focus-within:border-violet-400/60">
                <Input
                  value={input}
                  onChange={handleInputChange}
                  aria-label="Your message"
                  className="border-0 px-0 text-base shadow-none placeholder:text-slate-400 focus-visible:ring-0 md:text-sm"
                  placeholder="Ask a question"
                />
                {isLoading ? (
                  <Button
                    key="stop"
                    type="button"
                    size="icon"
                    aria-label="Stop reply"
                    onClick={() => stop()}
                    className="shrink-0 rounded-xl bg-white/10 hover:bg-white/20"
                  >
                    <Square className="size-3.5 fill-current" />
                  </Button>
                ) : (
                  <Button
                    key="send"
                    type="submit"
                    size="icon"
                    aria-label="Send message"
                    disabled={!input.trim()}
                    className="shrink-0 rounded-xl"
                  >
                    <ArrowUp className="size-4" />
                  </Button>
                )}
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
