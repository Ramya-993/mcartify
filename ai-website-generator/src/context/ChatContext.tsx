// src/context/ChatContext.tsx

import React, { createContext, useContext, useState, ReactNode, useCallback } from 'react';
import { ChatMessage } from '../types/chat.types';
import { chatHistoryManager } from '../services/storage/chatHistory';

interface ChatContextType {
  messages: ChatMessage[];
  isTyping: boolean;
  addMessage: (message: ChatMessage) => void;
  addUserMessage: (content: string) => ChatMessage;
  addAssistantMessage: (content: string, metadata?: any) => ChatMessage;
  clearMessages: () => void;
  setTyping: (typing: boolean) => void;
  deleteMessage: (id: string) => void;
  loadHistory: () => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

interface ChatProviderProps {
  children: ReactNode;
}

export function ChatProvider({ children }: ChatProviderProps) {
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    return chatHistoryManager.getChatHistory();
  });
  const [isTyping, setIsTyping] = useState(false);

  const addMessage = useCallback((message: ChatMessage) => {
    setMessages(prev => {
      const updated = [...prev, message];
      chatHistoryManager.saveChatHistory(updated);
      return updated;
    });
  }, []);

  const addUserMessage = useCallback((content: string): ChatMessage => {
    const message: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content,
      timestamp: new Date(),
    };
    addMessage(message);
    return message;
  }, [addMessage]);

  const addAssistantMessage = useCallback((content: string, metadata?: any): ChatMessage => {
    const message: ChatMessage = {
      id: `assistant-${Date.now()}`,
      role: 'assistant',
      content,
      timestamp: new Date(),
      metadata,
    };
    addMessage(message);
    return message;
  }, [addMessage]);

  const clearMessages = useCallback(() => {
    setMessages([]);
    chatHistoryManager.clearChatHistory();
  }, []);

  const setTyping = useCallback((typing: boolean) => {
    setIsTyping(typing);
  }, []);

  const deleteMessage = useCallback((id: string) => {
    setMessages(prev => {
      const updated = prev.filter(msg => msg.id !== id);
      chatHistoryManager.saveChatHistory(updated);
      return updated;
    });
  }, []);

  const loadHistory = useCallback(() => {
    const history = chatHistoryManager.getChatHistory();
    setMessages(history);
  }, []);

  const value: ChatContextType = {
    messages,
    isTyping,
    addMessage,
    addUserMessage,
    addAssistantMessage,
    clearMessages,
    setTyping,
    deleteMessage,
    loadHistory,
  };

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChat(): ChatContextType {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChat must be used within ChatProvider');
  }
  return context;
}

export default ChatContext;