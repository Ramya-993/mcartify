// src/components/layout/ChatPanel.tsx

import React from 'react';
import { MessageSquare } from 'lucide-react';

interface ChatPanelProps {
  children: React.ReactNode;
}

export default function ChatPanel({ children }: ChatPanelProps) {
  return (
    <div className="flex flex-col h-full">
      {/* Chat Header */}
      <div className="px-6 py-4 border-b border-gray-200 bg-white">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
            <MessageSquare className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Chat</h2>
            <p className="text-sm text-gray-500">Describe your website</p>
          </div>
        </div>
      </div>

      {/* Chat Content */}
      <div className="flex-1 overflow-hidden">
        {children}
      </div>
    </div>
  );
}