import { apiRequest, getAuthToken } from "@/lib/api";

export interface ChatMessage {
  role: "user" | "model";
  content: string;
}

export interface ChatResponse {
  message: string;
  history: ChatMessage[];
}

export async function sendChatMessage(message: string): Promise<ChatResponse | null> {
  const token = await getAuthToken();
  const response = await apiRequest<ChatResponse>("/api/chat", {
    method: "POST",
    body: { message },
    token,
  });

  if (response.ok && response.data) {
    return response.data;
  }
  return null;
}
