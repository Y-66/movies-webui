"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { motion } from "framer-motion";
import {
  User,
  Film,
  Copy,
  ThumbsUp,
  ThumbsDown,
  Check,
  Sparkles,
  RefreshCw,
  Calendar,
  TrendingUp,
} from "lucide-react";
import { Card, CardTitle } from "@/components/ui/card";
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
          <div className="mt-4 grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 w-full">
            {msg.recommendations.map((rec) => (
              <Card
                key={rec.id}
                className="bg-[#0f0f11] border-white/5 hover:border-indigo-500/30 transition-all duration-500 cursor-pointer group rounded-2xl shadow-xl hover:shadow-2xl hover:shadow-indigo-500/10 hover:-translate-y-1 overflow-hidden flex flex-col relative"
                onClick={() => rec.link && window.open(rec.link, "_blank")}
              >
                {/* Full Movie Poster - 2:3 Aspect Ratio */}
                <div className="relative w-full aspect-[2/3] overflow-hidden bg-[#18181b]">
                  {rec.poster_url ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={rec.poster_url}
                      alt={rec.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-90 group-hover:opacity-100"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-zinc-700 bg-gradient-to-br from-zinc-900 to-black">
                      <Film className="w-12 h-12 mb-3 opacity-20 shadow-lg" />
                    </div>
                  )}

                  {/* Cinematic Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0f0f11] via-black/20 to-transparent opacity-90 group-hover:opacity-100 transition-opacity duration-500" />

                  {/* Floating Badges */}
                  <div className="absolute top-3 left-3 right-3 flex justify-between items-start z-10 pointer-events-none">
                    {rec.popularity ? (
                      <div className="flex items-center gap-1.5 bg-black/40 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/10 shadow-[0_4px_12px_rgba(0,0,0,0.5)]">
                        <TrendingUp className="w-3.5 h-3.5 text-emerald-400 drop-shadow-md" />
                        <span className="text-[11px] font-bold text-emerald-50 tracking-wide">
                          {Math.round(rec.popularity)}
                        </span>
                      </div>
                    ) : (
                      <div />
                    )}
                    {rec.release_date && (
                      <div className="flex items-center gap-1.5 bg-black/40 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/10 shadow-[0_4px_12px_rgba(0,0,0,0.5)]">
                        <Calendar className="w-3.5 h-3.5 text-indigo-400 drop-shadow-md" />
                        <span className="text-[11px] font-bold text-indigo-50 tracking-wide">
                          {rec.release_date.split("-")[0] || rec.release_date}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Content Section */}
                <div className="p-4 pt-5 flex flex-col flex-1 relative z-10 bg-[#0a0a0c] border-t border-white/5 transition-transform duration-500">
                  <div className="flex-1">
                    <CardTitle className="text-[15px] font-bold text-zinc-50 group-hover:text-indigo-400 transition-colors line-clamp-1 leading-tight mb-2 drop-shadow-md">
                      {rec.title}
                    </CardTitle>
                    {rec.overview ? (
                      <p className="text-[12.5px] text-zinc-400 line-clamp-3 leading-relaxed group-hover:text-zinc-300 transition-colors duration-500">
                        {rec.overview}
                      </p>
                    ) : (
                      <p className="text-[12.5px] text-zinc-600 line-clamp-1 italic">
                        No overview available
                      </p>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
