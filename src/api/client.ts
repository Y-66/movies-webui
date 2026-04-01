import { ChatHistoryDetail, HistorySession, ChatResponse } from '../types/api';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

export const fetchHealth = async () => {
  const res = await fetch(`${BASE_URL}/system/health`);
  return res.json();
};

export const fetchSessions = async (): Promise<HistorySession[]> => {
  const res = await fetch(`${BASE_URL}/chat/sessions`);
  if (!res.ok) throw new Error('Failed to fetch sessions');
  return res.json();
};

export const fetchSessionHistory = async (sessionId: string): Promise<ChatHistoryDetail> => {
  const res = await fetch(`${BASE_URL}/chat/history/${sessionId}`);
  if (!res.ok) throw new Error('Failed to fetch history');
  return res.json();
};

export const deleteSession = async (sessionId: string): Promise<void> => {
  const res = await fetch(`${BASE_URL}/chat/sessions/${sessionId}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to delete session');
};

export const sendChatMessage = async (sessionId: string, userInput: string): Promise<ChatResponse> => {
  const res = await fetch(`${BASE_URL}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ session_id: sessionId, user_input: userInput }),
  });
  if (!res.ok) throw new Error('Failed to send message');
  return res.json();
};
