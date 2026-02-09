// src/components/chat/ChatInterface.tsx

import React, { useRef, useEffect } from 'react';
import ChatMessage from './ChatMessage';
import ChatInput from './ChatInput';
import TypingIndicator from './TypingIndicator';

interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date | number;
}

interface ChatInterfaceProps {
  messages: Message[];
  isTyping: boolean;
  onSendMessage: (message: string) => void;
  disabled?: boolean;
}

export default function ChatInterface({
  messages,
  isTyping,
  onSendMessage,
  disabled = false,
}: ChatInterfaceProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  return (
    <div className="flex flex-col h-full">
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center max-w-md">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">👋</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Welcome to AI Website Generator!
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                Tell me what kind of e-commerce website you want to create, and I'll build it for you.
              </p>
              <div className="space-y-2 text-xs text-left bg-gray-50 rounded-lg p-4">
                <p className="font-semibold text-gray-700">Try asking:</p>
                <ul className="space-y-1 text-gray-600">
                  <li>• "Create a modern shoe store"</li>
                  <li>• "Build a fashion e-commerce site"</li>
                  <li>• "Make an electronics shop with blue theme"</li>
                </ul>
              </div>
            </div>
          </div>
        ) : (
          <>
            {messages.map((message, index) => (
              <ChatMessage 
                key={message.id || `message-${index}-${message.timestamp}`} 
                message={message} 
              />
            ))}
            {isTyping && <TypingIndicator />}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Input Area */}
      <div className="border-t border-gray-200 p-4 bg-white">
        <ChatInput onSend={onSendMessage} disabled={disabled || isTyping} />
      </div>
    </div>
  );
}