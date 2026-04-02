"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { motion } from "framer-motion";
import {
  Bot,
  User,
  Film,
  Copy,
  ThumbsUp,
  ThumbsDown,
  Check,
  Sparkles,
  RefreshCw,
  MoreHorizontal,
} from "lucide-react";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { TypingIndicator } from "@/src/components/chat/TypingIndicator";
import { Message } from "./types";

export function ChatMessage({ msg }: { msg: Message }) {
  const [isCopied, setIsCopied] = useState(false);
  const [feedback, setFeedback] = useState<"up" | "down" | null>(null);

  const handleCopy = async () => {
    if (!msg.content) return;
    try {
      await navigator.clipboard.writeText(msg.content);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy text", err);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 400, damping: 30 }}
      className={`flex gap-4 ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}
    >
      <div
        className={`flex-shrink-0 w-10 h-10 rounded-2xl flex items-center justify-center shadow-xl ${
          msg.role === "agent"
            ? "bg-gradient-to-br from-[#18181b] to-black border border-white/5 text-indigo-400 ring-1 ring-indigo-500/20"
            : "bg-gradient-to-tr from-indigo-600 to-indigo-500 text-white ring-1 ring-white/10"
        }`}
      >
        {msg.role === "agent" ? (
          <Sparkles className="w-5 h-5 text-indigo-400" />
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
          <div className="relative w-full">
            {msg.role === "user" ? (
              <div className="p-5 rounded-3xl bg-indigo-600 text-white rounded-tr-sm shadow-lg shadow-indigo-900/20">
                <div className="prose prose-invert prose-p:leading-relaxed max-w-none text-[15px] relative z-10">
                  <ReactMarkdown>{msg.content}</ReactMarkdown>
                </div>
              </div>
            ) : (
              <div className="py-2 relative w-full">
                {/* Ambient glowing background instead of a harsh bubble */}
                <div className="absolute top-0 -left-10 w-48 h-48 bg-indigo-500/10 blur-[60px] rounded-full pointer-events-none -z-10"></div>

                {/* Minimal, beautiful direct text block */}
                <div className="prose prose-invert prose-p:leading-relaxed prose-a:text-indigo-400 max-w-none text-[16px] text-zinc-200 relative z-10">
                  <ReactMarkdown>
                    {msg.content ||
                      (!msg.recommendations?.length ? "No content" : "")}
                  </ReactMarkdown>
                </div>
              </div>
            )}

            {/* AI Action Toolbar Component - Always visible, sleek under-text design */}
            {msg.role === "agent" && !msg.isTyping && !msg.currentStage && (
              <div className="flex items-center justify-start gap-2 mt-4 opacity-100 border-t border-white/5 pt-3 w-fit relative z-20 pointer-events-auto">
                <TooltipProvider delayDuration={300}>
                  <div className="flex items-center gap-2">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 rounded-lg hover:bg-white/10 hover:text-zinc-100 text-zinc-400 transition-all font-medium"
                          onClick={handleCopy}
                        >
                          {isCopied ? (
                            <Check className="w-4 h-4 text-emerald-400" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent
                        side="bottom"
                        sideOffset={8}
                        className="bg-[#18181b] border-white/10 text-xs"
                      >
                        {isCopied ? "Copied!" : "Copy response"}
                      </TooltipContent>
                    </Tooltip>

                    <div className="h-4 w-[1px] bg-white/10 mx-0.5"></div>

                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className={`h-8 w-8 rounded-lg transition-all ${
                            feedback === "up"
                              ? "text-emerald-400 bg-emerald-400/10 hover:bg-emerald-400/20"
                              : "text-zinc-400 hover:bg-white/10 hover:text-emerald-400"
                          }`}
                          onClick={() =>
                            setFeedback(feedback === "up" ? null : "up")
                          }
                        >
                          <ThumbsUp
                            className={`w-4 h-4 ${feedback === "up" ? "fill-emerald-400/20" : ""}`}
                          />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent
                        side="bottom"
                        sideOffset={8}
                        className="bg-[#18181b] border-white/10 text-xs"
                      >
                        Good response
                      </TooltipContent>
                    </Tooltip>

                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className={`h-8 w-8 rounded-lg transition-all ${
                            feedback === "down"
                              ? "text-rose-400 bg-rose-400/10 hover:bg-rose-400/20"
                              : "text-zinc-400 hover:bg-white/10 hover:text-rose-400"
                          }`}
                          onClick={() =>
                            setFeedback(feedback === "down" ? null : "down")
                          }
                        >
                          <ThumbsDown
                            className={`w-4 h-4 ${feedback === "down" ? "fill-rose-400/20" : ""}`}
                          />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent
                        side="bottom"
                        sideOffset={8}
                        className="bg-[#18181b] border-white/10 text-xs"
                      >
                        Bad response
                      </TooltipContent>
                    </Tooltip>

                    <div className="h-4 w-[1px] bg-white/10 mx-0.5"></div>

                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 rounded-lg hover:bg-white/10 hover:text-zinc-100 text-zinc-400 transition-all active:rotate-180 duration-500"
                          onClick={() => console.log("Regenerate clicked")}
                        >
                          <RefreshCw className="w-4 h-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent
                        side="bottom"
                        sideOffset={8}
                        className="bg-[#18181b] border-white/10 text-xs"
                      >
                        Regenerate
                      </TooltipContent>
                    </Tooltip>
                  </div>
                </TooltipProvider>
              </div>
            )}
          </div>
        )}

        {msg.recommendations && msg.recommendations.length > 0 && (
          <div className="mt-3 grid gap-4 grid-cols-1 sm:grid-cols-2 w-full">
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
  );
}
