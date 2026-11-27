export type MessageInputType = 'text' | 'voice';

export interface AudioData {
  mimeType: string;
  base64: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
  inputType?: MessageInputType;
  transcript?: string;
  audio?: AudioData | null;
  audioUrl?: string;
  isVoicePending?: boolean;
  isError?: boolean;
}

export interface ChatSession {
  id: string; // sessionId
  title: string;
  createdAt: number;
  updatedAt: number;
  messages: Message[];
}

export type WebhookEnvironment = 'test' | 'production';

export interface N8nChatResponse {
  reply: string;
  sessionId?: string;
  inputType?: MessageInputType;
  transcript?: string;
  audio?: AudioData | null;
}
