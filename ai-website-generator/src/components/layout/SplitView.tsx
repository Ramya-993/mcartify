// src/components/layout/SplitView.tsx

import React from 'react';

interface SplitViewProps {
  leftPanel: React.ReactNode;
  rightPanel: React.ReactNode;
}

export default function SplitView({ leftPanel, rightPanel }: SplitViewProps) {
  return (
    <div className="flex h-full w-full">
      {/* Left Panel - Chat */}
      <div className="w-1/2 border-r border-gray-200 flex flex-col bg-white">
        {leftPanel}
      </div>

      {/* Right Panel - Preview */}
      <div className="w-1/2 flex flex-col bg-gray-50">
        {rightPanel}
      </div>
    </div>
  );
}