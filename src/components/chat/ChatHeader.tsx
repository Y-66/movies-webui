import { Film } from "lucide-react";
import { SidebarTrigger } from "@/components/ui/sidebar";

export function ChatHeader() {
  return (
    <header className="flex items-center justify-between px-6 py-4 border-b border-white/5 bg-black/10 backdrop-blur-xl sticky top-0 z-20">
      <div className="flex items-center gap-3">
        <SidebarTrigger className="mr-2" />
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
          <Film className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-lg font-medium tracking-wide">MoviesRec Agent</h1>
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
  );
}
