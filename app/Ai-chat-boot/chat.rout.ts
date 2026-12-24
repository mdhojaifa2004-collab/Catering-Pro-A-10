import { apiRequest, getAuthToken } from "@/lib/api";

export interface ChatMessage {
  role: "user" | "model";
  content: string;
}

export interface ChatResponse {
  role?: "guest" | "admin" | "manager" | "customer";
  message: string;
  history: ChatMessage[];
}

export interface ChatRequestResult {
  response: ChatResponse | null;
  error: string | null;
  status: number;
}

/**
 * Sends one chat message to `/api/chat`.
 * Includes the Bearer token when signed in so the backend can provide a
 * role-scoped response; visitors without a session are allowed as guests.
 */
export async function sendChatRequest(message: string): Promise<ChatRequestResult> {
  const token = await getAuthToken();
  const result = await apiRequest<ChatResponse>("/api/chat", {
    method: "POST",
    body: { message },
    token,
  });

  if (result.ok && result.data?.message) {
    return { response: result.data, error: null, status: result.status };
  }

  if (result.status === 401) {
    return {
      response: null,
      error: "Your session has expired. Please sign in again to chat with CaterPro Assistant.",
      status: result.status,
    };
  }

  if (result.status === 403) {
    return {
      response: null,
      error: result.message || "You do not have permission to use CaterPro Assistant with this account.",
      status: result.status,
    };
  }

  return {
    response: null,
    error: result.message || "I'm sorry, I couldn't reach the AI service right now. Please try again.",
    status: result.status,
  };
}

/** Backwards-compatible helper for callers that only need the response payload. */
export async function sendChatMessage(message: string): Promise<ChatResponse | null> {
  const { response } = await sendChatRequest(message);
  return response;
}
