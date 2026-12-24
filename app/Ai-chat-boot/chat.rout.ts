import { API_BASE_URL, getAuthToken } from "@/lib/api";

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

export interface SendChatOptions {
  /** Called with each streamed text chunk when streaming is enabled. */
  onChunk?: (chunk: string) => void;
  signal?: AbortSignal;
}

interface ChatStreamEvent {
  type?: "chunk" | "done" | "error";
  text?: string;
  message?: string;
  role?: ChatResponse["role"];
  history?: ChatMessage[];
}

function friendlyChatError(status: number, message?: string): string {
  if (status === 401) {
    return "Your session has expired. Please sign in again to chat with CaterPro Assistant.";
  }
  if (status === 403) {
    return message || "You do not have permission to use CaterPro Assistant with this account.";
  }
  return message || "I'm sorry, I couldn't reach the AI service right now. Please try again.";
}

/**
 * Reads the backend's Server-Sent Events stream (`data: {...}\n\n`),
 * forwarding text chunks and resolving with the final message + history.
 */
async function readChatStream(
  response: Response,
  onChunk?: (chunk: string) => void,
): Promise<ChatRequestResult> {
  const reader = response.body?.getReader();
  if (!reader) {
    return {
      response: null,
      error: "I'm sorry, I couldn't reach the AI service right now. Please try again.",
      status: response.status,
    };
  }

  const decoder = new TextDecoder();
  const state: { done: ChatResponse | null; error: string | null; text: string } = {
    done: null,
    error: null,
    text: "",
  };

  const handleEvent = (rawEvent: string) => {
    const dataLines = rawEvent
      .split(/\r?\n/)
      .filter((line) => line.startsWith("data:"))
      .map((line) => line.slice(5).trimStart());
    if (dataLines.length === 0) return;
    let event: ChatStreamEvent;
    try {
      event = JSON.parse(dataLines.join("\n")) as ChatStreamEvent;
    } catch {
      return;
    }
    if (event.type === "chunk" && typeof event.text === "string") {
      state.text += event.text;
      onChunk?.(event.text);
    } else if (event.type === "done") {
      state.done = {
        role: event.role,
        message: event.message || state.text,
        history: Array.isArray(event.history) ? event.history : [],
      };
    } else if (event.type === "error") {
      state.error = event.message || "AI chat failed. Please try again later.";
    }
  };

  let buffer = "";
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let boundary = buffer.indexOf("\n\n");
    while (boundary !== -1) {
      handleEvent(buffer.slice(0, boundary));
      buffer = buffer.slice(boundary + 2);
      boundary = buffer.indexOf("\n\n");
    }
    if (state.done || state.error) {
      await reader.cancel().catch(() => undefined);
      break;
    }
  }
  buffer += decoder.decode();
  if (buffer.trim()) handleEvent(buffer);

  if (state.done) {
    return { response: state.done, error: null, status: response.status };
  }
  if (state.text) {
    return {
      response: { message: state.text, history: [] },
      error: state.error,
      status: response.status,
    };
  }
  return {
    response: null,
    error: state.error || "I'm sorry, I couldn't reach the AI service right now. Please try again.",
    status: response.status,
  };
}

/**
 * Sends one chat message to `/api/chat`.
 * Includes the Bearer token when signed in so the backend can provide a
 * role-scoped response; visitors without a session are allowed as guests.
 * When `onChunk` is provided the response is streamed via SSE for faster
 * first-visible text; without it the original JSON response is used.
 */
export async function sendChatRequest(
  message: string,
  options: SendChatOptions = {},
): Promise<ChatRequestResult> {
  const token = await getAuthToken();
  const wantsStream = typeof options.onChunk === "function";
  const headers: Record<string, string> = {
    Accept: wantsStream ? "text/event-stream" : "application/json",
    "Content-Type": "application/json",
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  try {
    const res = await fetch(`${API_BASE_URL}/api/chat`, {
      method: "POST",
      headers,
      body: JSON.stringify({ message, ...(wantsStream ? { stream: true } : {}) }),
      ...(options.signal ? { signal: options.signal } : {}),
    });

    const contentType = res.headers.get("content-type") || "";
    if (res.ok && contentType.includes("text/event-stream") && res.body) {
      return await readChatStream(res, options.onChunk);
    }

    let data: (ChatResponse & { message?: string }) | null = null;
    let text = "";
    try {
      text = await res.text();
      if (text) data = JSON.parse(text) as ChatResponse & { message?: string };
    } catch {
      data = null;
    }

    if (res.ok && data?.message) {
      return { response: data, error: null, status: res.status };
    }

    return {
      response: null,
      error: friendlyChatError(res.status, data?.message),
      status: res.status,
    };
  } catch (error) {
    if ((error as { name?: string } | null)?.name === "AbortError") {
      return { response: null, error: "Request cancelled.", status: 0 };
    }
    return {
      response: null,
      error: "I'm sorry, I couldn't reach the AI service right now. Please try again.",
      status: 0,
    };
  }
}

/** Backwards-compatible helper for callers that only need the response payload. */
export async function sendChatMessage(message: string): Promise<ChatResponse | null> {
  const { response } = await sendChatRequest(message);
  return response;
}
