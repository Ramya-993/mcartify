// src/types/ai.types.ts
// Type definitions for AI-generated content

export interface GeneratedFile {
  path: string;
  content: string;
  language: 'typescript' | 'javascript' | 'json' | 'css' | 'markdown' | 'plaintext';
}

export interface AIResponse {
  explanation: string;
  files: GeneratedFile[];
  dependencies: string[];
  theme: {
    name: string;
    primaryColor: string;
    secondaryColor: string;
  };
  metadata?: {
    duration: number;
    phasesExecuted: number;
    insights: any;
  };
}

export interface ConversationMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface CodeGenerationRequest {
  prompt: string;
  context?: string;
  existingFiles?: GeneratedFile[];
}

export interface CodeGenerationResponse {
  files: GeneratedFile[];
  summary: {
    totalFiles: number;
    totalLines: number;
    componentsCreated: string[];
  };
}