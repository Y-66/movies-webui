import { MovieRecommendation } from "@/src/types/api";

export type Message = {
  id: string;
  role: "user" | "agent";
  content: string;
  recommendations?: MovieRecommendation[];
  currentStage?: string;
  isTyping?: boolean;
};