"use client";

import { useState, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Bot, User, Film, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { MovieRecommendation } from "@/src/types/api";
import { TypingIndicator } from "@/src/components/chat/TypingIndicator";

type Message = {
  id: string;
  role: "user" | "agent";
  content: string;
  recommendations?: MovieRecommendation[];
  currentStage?: string;
  isTyping?: boolean;
};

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
  const [sessionId] = useState("default");
  const [isAutoScroll, setIsAutoScroll] = useState(true);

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
    }
  };

  return (
    <div className="flex flex-col h-screen bg-[#050505] text-zinc-100 selection:bg-indigo-500/30 font-sans relative overflow-hidden">
      {/* Cool Background Setup (Aceternity style) */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(99,102,241,0.15)_0%,rgba(0,0,0,0)_50%)]" />
        <div className="absolute top-[-10%] -left-10 w-[40rem] h-[40rem] bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-[-10%] -right-10 w-[40rem] h-[40rem] bg-purple-500/10 rounded-full blur-[100px] pointer-events-none" />
      </div>

      <header className="flex items-center justify-between px-6 py-4 border-b border-white/5 bg-black/10 backdrop-blur-xl sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Film className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-medium tracking-wide">
              MoviesRec Agent
            </h1>
            <p className="text-xs text-zinc-500">Powered by LangGraph</p>
          </div>
        </div>
        <div className="flex gap-2">
          <div className="px-3 py-1 rounded-full bg-white/5 border border-white/5 text-xs text-zinc-400 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
            System Online
          </div>
        </div>
      </header>

      <div
        className="flex-1 overflow-y-auto px-4 py-8 scroll-smooth relative z-10"
        onScroll={handleScroll}
        ref={scrollRef}
      >
        <div className="max-w-4xl mx-auto space-y-8 pb-32 relative">
          <AnimatePresence initial={false}>
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
                className={`flex gap-4 ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}
              >
                <div
                  className={`flex-shrink-0 w-10 h-10 rounded-2xl flex items-center justify-center shadow-xl ${
                    msg.role === "agent"
                      ? "bg-[#18181b] border border-white/10 text-indigo-400"
                      : "bg-gradient-to-tr from-indigo-600 to-indigo-500 text-white"
                  }`}
                >
                  {msg.role === "agent" ? (
                    <Bot className="w-5 h-5" />
                  ) : (
                    <User className="w-5 h-5" />
                  )}
                </div>

                <div
                  className={`flex flex-col max-w-[85%] ${msg.role === "user" ? "items-end" : "items-start"} gap-2`}
                >
                  {msg.isTyping || msg.currentStage ? (
                    <TypingIndicator currentStage={msg.currentStage} />
                  ) : null}

                  {!msg.isTyping && !msg.currentStage && (
                    <div
                      className={`p-5 rounded-3xl ${
                        msg.role === "user"
                          ? "bg-indigo-600 text-white rounded-tr-sm shadow-lg shadow-indigo-900/20"
                          : "bg-[#18181b] border border-white/5 text-zinc-300 rounded-tl-sm backdrop-blur-md shadow-2xl"
                      }`}
                    >
                      <div className="prose prose-invert prose-p:leading-relaxed max-w-none text-[15px]">
                        <ReactMarkdown>
                          {msg.content ||
                            (msg.role === "agent" &&
                            !msg.recommendations?.length
                              ? "No content"
                              : "")}
                        </ReactMarkdown>
                      </div>
                    </div>
                  )}

                  {msg.recommendations && msg.recommendations.length > 0 && (
                    <div className="mt-2 grid gap-4 grid-cols-1 sm:grid-cols-2 w-full">
                      {msg.recommendations.map((rec) => (
                        <Card
                          key={rec.id}
                          className="bg-[#18181b] border-white/5 hover:border-indigo-500/50 hover:bg-[#202023] transition-all cursor-pointer group shadow-xl"
                        >
                          <CardHeader className="p-5">
                            <div className="flex items-start justify-between gap-4">
                              <CardTitle className="text-base font-medium text-zinc-100 group-hover:text-indigo-400 transition-colors line-clamp-2 leading-snug">
                                {rec.title}
                              </CardTitle>
                              <div className="p-2 rounded-lg bg-white/5 text-zinc-500 group-hover:bg-indigo-500/10 group-hover:text-indigo-400 transition-colors">
                                <Film className="w-4 h-4" />
                              </div>
                            </div>
                          </CardHeader>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-[#050505] via-[#050505]/80 to-transparent pt-24 z-20">
        <div className="max-w-4xl mx-auto relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-500 rounded-[2rem] blur opacity-20 group-focus-within:opacity-40 transition duration-1000 group-hover:duration-200" />
          <div className="relative bg-[#18181b] border border-white/10 rounded-[1.5rem] shadow-2xl overflow-hidden flex items-end">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Enter your mood or movies you'd like to watch..."
              className="w-full max-h-[200px] min-h-[60px] bg-transparent text-zinc-100 placeholder:text-zinc-600 px-6 py-5 focus:outline-none resize-none scrollbar-hide text-[15px]"
              disabled={isProcessing}
              rows={1}
            />
            <div className="p-3">
              <Button
                onClick={handleSend}
                disabled={!input.trim() || isProcessing}
                size="icon"
                className="w-12 h-12 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white transition-all disabled:opacity-50 disabled:hover:bg-indigo-600 shadow-lg shadow-indigo-900/30"
              >
                {isProcessing ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Send className="w-5 h-5" />
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
