// src/hooks/useChat.ts

import { useState, useCallback } from 'react';
import { ChatMessage } from '../types/chat.types';
import { useAIGeneration } from './useAIGeneration';

interface UseChatResult {
  messages: ChatMessage[];
  isLoading: boolean;
  error: string | null;
  sendMessage: (content: string) => Promise<void>;
  clearChat: () => void;
  clearError: () => void;
}

export function useChat(): UseChatResult {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const { isGenerating, error, generateWebsite, clearError } = useAIGeneration();

  const sendMessage = useCallback(
    async (content: string) => {
      if (!content.trim()) return;

      // Add user message
      const userMessage: ChatMessage = {
        id: Date.now().toString(),
        role: 'user',
        content: content.trim(),
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, userMessage]);

      // Generate AI response
      const response = await generateWebsite(content.trim(), messages);

      if (response) {
        // Add AI message
        const aiMessage: ChatMessage = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: response.explanation,
          timestamp: new Date(),
          metadata: {
            filesGenerated: response.files.length,
            dependencies: response.dependencies,
            theme: response.theme,
          },
        };

        setMessages((prev) => [...prev, aiMessage]);
      } else {
        // Add error message
        const errorMessage: ChatMessage = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: 'Sorry, I encountered an error generating your website. Please try again.',
          timestamp: new Date(),
          isError: true,
        };

        setMessages((prev) => [...prev, errorMessage]);
      }
    },
    [messages, generateWebsite]
  );

  const clearChat = useCallback(() => {
    setMessages([]);
    clearError();
  }, [clearError]);

  return {
    messages,
    isLoading: isGenerating,
    error,
    sendMessage,
    clearChat,
    clearError,
  };
}

export default useChat;