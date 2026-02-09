// src/types/chat.types.ts

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  isError?: boolean;
  metadata?: {
    filesGenerated?: number;
    dependencies?: string[];
    theme?: Theme;
  };
}

export interface Theme {
  name: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor?: string;
}

export interface ChatState {
  messages: ChatMessage[];
  isLoading: boolean;
  error: string | null;
}

export interface SendMessageOptions {
  content: string;
  attachments?: File[];
}