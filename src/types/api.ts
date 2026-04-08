export interface MovieRecommendation {
  id: number;
  title: string;
  release_date?: string;
  popularity?: number;
  poster_url?: string;
  overview?: string;
  link?: string;
}

export interface ChatMessage {
  type: 'human' | 'ai';
  data: {
    content: string;
    // other properties if needed
  };
}

export interface HistorySession {
  session_id: string;
  updated_at: string;
  message_count: number;
  file?: string;
}

export interface ChatHistoryDetail {
  session_id: string;
  updated_at: string;
  message_count: number;
  messages: ChatMessage[];
}

export interface ChatResponse {
  session_id: string;
  request_id: string;
  created_at: string;
  response: string;
  latency_ms: number;
  message_count: number;
  stage_trace: string[];
  recommendation_count: number;
  recommendation_cards: MovieRecommendation[];
  intent_data?: Record<string, unknown>;
}
