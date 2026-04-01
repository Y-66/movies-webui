import { Plus, MessageSquare, Trash2, Clapperboard, Clock } from "lucide-react";
import { HistorySession } from "@/src/types/api";
import { formatDistanceToNow } from "date-fns";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuAction,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";

interface AppSidebarProps {
  sessions: HistorySession[];
  currentSessionId: string;
  onSelectSession: (id: string) => void;
  onNewSession: () => void;
  onDeleteSession: (id: string) => void;
}

const formatTime = (dateStr?: string) => {
  if (!dateStr) return "Just now";
  try {
    return formatDistanceToNow(new Date(dateStr), { addSuffix: true });
  } catch {
    return "Recently";
  }
};

export function AppSidebar({
  sessions,
  currentSessionId,
  onSelectSession,
  onNewSession,
  onDeleteSession,
}: AppSidebarProps) {
  return (
    <Sidebar 
      className="!border-r-0 text-zinc-300 [&_[data-sidebar=border]]:hidden"
      style={{
        "--sidebar": "#050505",
        "--sidebar-border": "transparent",
        "--sidebar-ring": "transparent",
      } as React.CSSProperties}
    >
      <SidebarHeader className="p-4 bg-transparent mt-2">
        <Button
          onClick={onNewSession}
          className="w-full justify-start gap-3 bg-gradient-to-r from-indigo-500/10 to-purple-500/10 border border-indigo-500/20 text-indigo-400 hover:bg-indigo-500/20 hover:text-indigo-300 shadow-lg shadow-indigo-500/5 transition-all duration-300 h-11"
        >
          <div className="bg-indigo-500/20 p-1 rounded-md">
            <Plus size={16} className="text-indigo-300" />
          </div>
          <span className="font-medium tracking-wide">New Chat</span>
        </Button>
      </SidebarHeader>

      <SidebarContent className="bg-transparent mt-4">
        <SidebarGroup>
          <SidebarGroupLabel className="text-xs font-semibold text-zinc-500 tracking-wider uppercase mb-2 px-4 flex items-center gap-2">
            <Clock size={14} />
            Recent Conversations
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="px-2 space-y-1">
              {sessions.map((session) => {
                const isActive = session.session_id === currentSessionId;
                const title =
                  session.session_id === "default"
                    ? "Default Session"
                    : session.session_id.length > 20
                      ? session.session_id.substring(0, 8) + "..."
                      : session.session_id;

                return (
                  <SidebarMenuItem key={session.session_id}>
                    <SidebarMenuButton
                      isActive={isActive}
                      onClick={() => onSelectSession(session.session_id)}
                      className={`group h-auto p-3 flex flex-col items-start gap-2 transition-all duration-200 rounded-xl outline-none ${
                        isActive
                          ? "!bg-indigo-500/10 !ring-1 !ring-indigo-500/20 data-[active=true]:!bg-indigo-500/10 data-[active=true]:!text-zinc-100"
                          : "hover:!bg-white/[0.02] data-[active=true]:!bg-transparent"
                      }`}
                    >
                      <div className="flex items-center w-full gap-3">
                        <div
                          className={`p-1.5 rounded-lg flex-shrink-0 transition-colors ${
                            isActive
                              ? "bg-indigo-500/20 text-indigo-400"
                              : "bg-zinc-800/50 text-zinc-500 group-hover:bg-zinc-800 group-hover:text-zinc-300"
                          }`}
                        >
                          {isActive ? (
                            <Clapperboard size={16} />
                          ) : (
                            <MessageSquare size={16} />
                          )}
                        </div>
                        <span
                          className={`truncate flex-1 text-sm font-medium ${
                            isActive ? "text-zinc-100" : "text-zinc-400"
                          }`}
                        >
                          {title}
                        </span>
                      </div>
                      <div className="flex items-center justify-between w-full pl-10 pr-2">
                        <span className="text-[10px] text-zinc-500 font-medium">
                          {session.message_count} msgs
                        </span>
                        <span className="text-[10px] text-zinc-600">
                          {formatTime(session.updated_at)}
                        </span>
                      </div>
                    </SidebarMenuButton>
                    <SidebarMenuAction
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteSession(session.session_id);
                      }}
                      title="Delete Chat"
                      className={`text-zinc-500 hover:text-red-400 hover:bg-red-500/10 rounded-md transition-colors mr-2 ${
                        isActive ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                      }`}
                    >
                      <Trash2 size={15} />
                    </SidebarMenuAction>
                  </SidebarMenuItem>
                );
              })}
              {sessions.length === 0 && (
                <div className="px-4 py-12 flex flex-col items-center justify-center text-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-zinc-900 flex items-center justify-center">
                    <MessageSquare className="text-zinc-600 w-6 h-6" />
                  </div>
                  <div className="text-sm text-zinc-400 font-medium">
                    No recent chats
                  </div>
                  <p className="text-xs text-zinc-600 max-w-[180px]">
                    Start a new conversation to get movie recommendations.
                  </p>
                </div>
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
