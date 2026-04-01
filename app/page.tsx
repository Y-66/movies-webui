"use client";

import { useState, useRef, useEffect } from "react";
import { AnimatePresence } from "framer-motion";
import { Message } from "@/src/components/chat/types";
import { ChatHeader } from "@/src/components/chat/ChatHeader";
import { ChatMessage } from "@/src/components/chat/ChatMessage";
import { ChatInput } from "@/src/components/chat/ChatInput";
import { ChatBackground } from "@/src/components/chat/ChatBackground";

import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { AppSidebar } from "@/src/components/layout/AppSidebar";
import { fetchSessions, fetchSessionHistory, deleteSession } from "@/src/api/client";
import { HistorySession, ChatMessage as ChatMessageAPI } from "@/src/types/api";
import { v4 as uuidv4 } from "uuid";

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "init",
      role: "agent",
      content:
        "Hello! I am your personal movie recommendation assistant. What would you like to watch?",
    },
  ]);
  const [input, setInput] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [sessionId, setSessionId] = useState("default");
  const [sessions, setSessions] = useState<HistorySession[]>([]);
  const [isAutoScroll, setIsAutoScroll] = useState(true);

  const loadSessions = async () => {
    try {
      const data = await fetchSessions();
      setSessions(data);
    } catch (e) {
      console.error("Failed to load sessions", e);
    }
  };

  useEffect(() => {
    loadSessions();
    handleSelectSession(sessionId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSelectSession = async (id: string) => {
    setSessionId(id);
    try {
      const history = await fetchSessionHistory(id);
      if (history.messages && history.messages.length > 0) {
        setMessages(
          history.messages.map((m: ChatMessageAPI, i: number) => ({
            id: (m.data as { id?: string }).id || `history-${i}`,
            role: m.type === "human" ? "user" : "agent",
            content: m.data.content,
          }))
        );
      } else {
        setMessages([
          {
            id: "init",
            role: "agent",
            content:
              "Hello! I am your personal movie recommendation assistant. What would you like to watch?",
          },
        ]);
      }
    } catch (e) {
      console.error("Failed to load history", e);
    }
  };

  const handleNewSession = () => {
    const newId = uuidv4();
    setSessionId(newId);
    setMessages([
      {
        id: "init",
        role: "agent",
        content:
          "Hello! I am your personal movie recommendation assistant. What would you like to watch?",
      },
    ]);
  };

  const handleDeleteSession = async (id: string) => {
    try {
      await deleteSession(id);
      await loadSessions();
      if (id === sessionId) {
        handleNewSession();
      }
    } catch (e) {
      console.error("Failed to delete session", e);
    }
  };

  const scrollToBottom = () => {
    if (scrollRef.current && isAutoScroll) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  };

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const target = e.currentTarget;
    const isAtBottom =
      target.scrollHeight - target.scrollTop <= target.clientHeight + 50;
    setIsAutoScroll(isAtBottom);
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isProcessing]);

  const handleSend = async () => {
    if (!input.trim() || isProcessing) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsProcessing(true);
    setIsAutoScroll(true);

    const typingMsgId = Date.now().toString() + "-typing";
    setMessages((prev) => [
      ...prev,
      {
        id: typingMsgId,
        role: "agent",
        content: "",
        isTyping: true,
        currentStage: "Request sent...",
      },
    ]);

    try {
      const BASE_URL =
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";
      const res = await fetch(`${BASE_URL}/chat/stream`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "text/event-stream",
        },
        body: JSON.stringify({
          session_id: sessionId,
          user_input: userMessage.content,
        }),
      });

      if (!res.ok) throw new Error("Network response was not ok");

      const reader = res.body?.getReader();
      const decoder = new TextDecoder("utf-8");
      let buffer = "";

      const processEventChunk = (chunk: string) => {
        let event = "message";
        let dataStr = "";

        const lines = chunk.split("\n");
        for (const line of lines) {
          if (line.startsWith("event:")) {
            event = line.substring(6).trim();
          } else if (line.startsWith("data:")) {
            // 注意不要用trim()去除所有的空格，只去除开头的多余空格
            const dataContent = line.substring(line.indexOf("data:") + 5);
            dataStr += dataContent.startsWith(" ")
              ? dataContent.substring(1)
              : dataContent;
          }
        }

        if (!dataStr.trim()) return;

        try {
          let data: any = {};
          try {
            data = JSON.parse(dataStr);
          } catch (e) {
            // 如果后端直接返回字符串且缺少引号，或者JSON格式有缺损
            let rawData = dataStr.trim();
            if (rawData.startsWith('"') && rawData.endsWith('"')) {
              rawData = rawData.slice(1, -1);
            }
            data = { token: rawData };
          }

          setMessages((prev) =>
            prev.map((msg) => {
              if (msg.id === typingMsgId) {
                const newMsg = { ...msg };

                if (event === "stage") {
                  newMsg.currentStage = `Processing: ${data.stage || "Analyzing"}...`;
                } else if (event === "token") {
                  newMsg.isTyping = false;
                  newMsg.currentStage = undefined;
                  const tokenText =
                    data.text !== undefined
                      ? data.text
                      : data.token !== undefined
                        ? data.token
                        : data.content || "";
                  newMsg.content += tokenText;
                } else if (event === "final") {
                  newMsg.isTyping = false;
                  newMsg.currentStage = undefined;
                  if (data.response) {
                    newMsg.content = data.response;
                  }
                  if (data.recommendation_cards) {
                    newMsg.recommendations = data.recommendation_cards;
                  }
                } else if (event === "done") {
                  newMsg.isTyping = false;
                  newMsg.currentStage = undefined;
                }
                return newMsg;
              }
              return msg;
            }),
          );
          setTimeout(scrollToBottom, 50);
        } catch (e) {
          console.error("SSE JSON parse error", e);
        }
      };

      while (reader) {
        const { done, value } = await reader.read();

        if (value) {
          buffer += decoder.decode(value, { stream: true });

          // 按 \n\n 拆分帧，支持 \r\n\r\n 兼容
          const parts = buffer.split(/(?:\r?\n){2}/);

          // 最后一个始终留在 buffer 中等待下一次 read，可能是未完结的帧
          buffer = parts.pop() || "";

          parts.forEach((part) => {
            if (part.trim()) {
              processEventChunk(part);
            }
          });
        }

        if (done) {
          if (buffer.trim()) {
            processEventChunk(buffer.trim());
          }
          break;
        }
      }
    } catch (error) {
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === typingMsgId
            ? {
                id: typingMsgId,
                role: "agent",
                content:
                  "Sorry, there was an issue connecting to the recommendation service. Please try again later.",
                isTyping: false,
                currentStage: undefined,
              }
            : msg,
        ),
      );
    } finally {
      setIsProcessing(false);
      loadSessions(); // Refresh sessions to show the new chat in sidebar
    }
  };

  return (
    <SidebarProvider>
      <AppSidebar
        sessions={sessions}
        currentSessionId={sessionId}
        onSelectSession={handleSelectSession}
        onNewSession={handleNewSession}
        onDeleteSession={handleDeleteSession}
      />
      <SidebarInset className="relative flex flex-col h-screen w-full bg-[#050505] text-zinc-100 selection:bg-indigo-500/30 font-sans overflow-hidden">
        <ChatBackground />
        <ChatHeader />

        <div
          className="flex-1 overflow-y-auto px-4 py-8 scroll-smooth relative z-10"
          onScroll={handleScroll}
          ref={scrollRef}
        >
          <div className="max-w-4xl mx-auto space-y-8 pb-32 relative">
            <AnimatePresence initial={false}>
              {messages.map((msg) => (
                <ChatMessage key={msg.id} msg={msg} />
              ))}
            </AnimatePresence>
          </div>
        </div>

        <ChatInput
          input={input}
          isProcessing={isProcessing}
          onInputChange={setInput}
          onSend={handleSend}
        />
      </SidebarInset>
    </SidebarProvider>
  );
}
