"use client";

import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

interface TypingIndicatorProps {
  currentStage?: string;
}

export function TypingIndicator({ currentStage }: TypingIndicatorProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: -10 }}
      transition={{ duration: 0.4, type: "spring", bounce: 0.3 }}
      className="p-5 rounded-3xl bg-[#18181b]/80 border border-indigo-500/30 backdrop-blur-xl shadow-[0_0_40px_-10px_rgba(99,102,241,0.2)] flex flex-col gap-4 min-w-[280px] sm:min-w-[320px] relative overflow-hidden"
    >
      {/* Subtle sweep background effect */}
      <motion.div
        className="absolute inset-0 opacity-[0.03] bg-gradient-to-r from-transparent via-indigo-400 to-transparent"
        animate={{ x: ["-200%", "200%"] }}
        transition={{ duration: 2.5, ease: "linear", repeat: Infinity }}
      />

      <div className="flex items-center gap-3 relative z-10">
        <div className="relative flex items-center justify-center p-1">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
            className="w-6 h-6 rounded-full border-t-2 border-r-2 border-indigo-400/80 absolute"
          />
          <motion.div
            animate={{ rotate: -360 }}
            transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
            className="w-8 h-8 rounded-full border-b-2 border-l-2 border-purple-500/40 absolute scale-110"
          />
          <Sparkles className="w-3 h-3 text-indigo-300 relative z-10" />
        </div>

        <motion.div
          key={currentStage}
          initial={{ opacity: 0, filter: "blur(4px)", x: 10 }}
          animate={{ opacity: 1, filter: "blur(0px)", x: 0 }}
          transition={{ duration: 0.3 }}
          className="flex-1"
        >
          <span className="text-sm font-semibold tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 via-purple-300 to-pink-300">
            {currentStage || "Agent thinking deeply..."}
          </span>
        </motion.div>
      </div>

      {/* Animated glowing progress bar */}
      <div className="h-1.5 w-full bg-black/40 rounded-full overflow-hidden relative shadow-inner z-10">
        <motion.div
          className="absolute top-0 bottom-0 left-0 w-1/3 rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 shadow-[0_0_15px_rgba(99,102,241,1)]"
          animate={{ x: ["-100%", "300%"] }}
          transition={{ duration: 1.8, ease: "easeInOut", repeat: Infinity }}
        />
      </div>
    </motion.div>
  );
}
