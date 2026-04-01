import ReactMarkdown from "react-markdown";
import { motion } from "framer-motion";
import { Bot, User, Film } from "lucide-react";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { TypingIndicator } from "@/src/components/chat/TypingIndicator";
import { Message } from "./types";

export function ChatMessage({ msg }: { msg: Message }) {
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
                  (msg.role === "agent" && !msg.recommendations?.length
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
  );
}
