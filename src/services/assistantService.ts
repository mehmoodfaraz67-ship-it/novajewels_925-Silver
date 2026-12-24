import {
  AssistantChatMessage,
  AssistantRequestPayload,
  AssistantResponsePayload,
} from '../types/assistant';

const CHAT_STORAGE_KEY = 'novajewels_ai_assistant_history_v1';

export const DEFAULT_SUGGESTED_PROMPTS = [
  'Show 925 rings under PKR 15,000',
  'What are your best sellers?',
  'Compare Royal Solitaire vs Vespera Band',
  'How does shipping & WhatsApp checkout work?',
];

export const WELCOME_MESSAGE: AssistantChatMessage = {
  id: 'welcome-msg',
  role: 'assistant',
  text: 'Welcome to **NovaJewels**. I am your 925 Sterling Silver Shopping Assistant. I can help you search jewelry by category, size, or budget, compare pieces, manage your shopping bag, and guide you to WhatsApp checkout.',
  suggestedPrompts: DEFAULT_SUGGESTED_PROMPTS,
  createdAt: Date.now(),
};

export function loadStoredAssistantHistory(): AssistantChatMessage[] {
  try {
    const raw = sessionStorage.getItem(CHAT_STORAGE_KEY);
    if (!raw) return [WELCOME_MESSAGE];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return [WELCOME_MESSAGE];
  } catch {
    return [WELCOME_MESSAGE];
  }
}

export function saveStoredAssistantHistory(messages: AssistantChatMessage[]): void {
  try {
    sessionStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages.slice(-30)));
  } catch {
    // Ignore storage quota issues
  }
}

export class AssistantApiError extends Error {
  code: string;
  status: number;

  constructor(message: string, code = 'ASSISTANT_ERROR', status = 500) {
    super(message);
    this.name = 'AssistantApiError';
    this.code = code;
    this.status = status;
  }
}

export async function sendAssistantMessage(
  payload: AssistantRequestPayload,
  signal?: AbortSignal
): Promise<AssistantResponsePayload> {
  const response = await fetch('/api/assistant/chat', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
    signal,
  });

  let body: Record<string, unknown> = {};
  try {
    body = (await response.json()) as Record<string, unknown>;
  } catch {
    // Non-JSON response fallback
  }

  if (!response.ok) {
    const message =
      typeof body.error === 'string' && body.error.trim()
        ? body.error
        : `Assistant request failed (${response.status}). Please try again.`;
    const code = typeof body.code === 'string' ? body.code : 'HTTP_ERROR';
    throw new AssistantApiError(message, code, response.status);
  }

  return body as unknown as AssistantResponsePayload;
}
