import { Send, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ChatInputProps {
  input: string;
  isProcessing: boolean;
  onInputChange: (value: string) => void;
  onSend: () => void;
}

export function ChatInput({
  input,
  isProcessing,
  onInputChange,
  onSend,
}: ChatInputProps) {
  return (
    <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-[#050505] via-[#050505]/80 to-transparent pt-24 z-20 pointer-events-none">
      <div className="max-w-4xl mx-auto relative group pointer-events-auto">
        <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-500 rounded-[2rem] blur opacity-20 group-focus-within:opacity-40 transition duration-1000 group-hover:duration-200" />
        <div className="relative bg-[#18181b] border border-white/10 rounded-[1.5rem] shadow-2xl overflow-hidden flex items-end">
          <textarea
            value={input}
            onChange={(e) => onInputChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                onSend();
              }
            }}
            placeholder="Enter your mood or movies you'd like to watch..."
            className="w-full max-h-[200px] min-h-[60px] bg-transparent text-zinc-100 placeholder:text-zinc-600 px-6 py-5 focus:outline-none resize-none scrollbar-hide text-[15px]"
            disabled={isProcessing}
            rows={1}
          />
          <div className="p-3">
            <Button
              onClick={onSend}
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
  );
}
