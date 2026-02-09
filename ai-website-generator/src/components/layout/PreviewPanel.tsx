// src/components/layout/PreviewPanel.tsx

import React from 'react';
import { Code, Eye } from 'lucide-react';
import PreviewControls from '../preview/PreviewControls';

interface PreviewPanelProps {
  children: React.ReactNode;
  viewMode: 'preview' | 'code';
  deviceType: 'mobile' | 'tablet' | 'desktop';
  onViewModeChange: (mode: 'preview' | 'code') => void;
  onDeviceChange: (device: 'mobile' | 'tablet' | 'desktop') => void;
}

export default function PreviewPanel({
  children,
  viewMode,
  deviceType,
  onViewModeChange,
  onDeviceChange,
}: PreviewPanelProps) {
  return (
    <div className="flex flex-col h-full">
      {/* Preview Header */}
      <div className="px-6 py-4 border-b border-gray-200 bg-white flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
            {viewMode === 'preview' ? (
              <Eye className="w-5 h-5 text-purple-600" />
            ) : (
              <Code className="w-5 h-5 text-purple-600" />
            )}
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              {viewMode === 'preview' ? 'Live Preview' : 'Code View'}
            </h2>
            <p className="text-sm text-gray-500">
              {viewMode === 'preview' ? 'See your website live' : 'View generated code'}
            </p>
          </div>
        </div>

        {/* Controls */}
        <PreviewControls
          viewMode={viewMode}
          deviceType={deviceType}
          onViewModeChange={onViewModeChange}
          onDeviceChange={onDeviceChange}
        />
      </div>

      {/* Preview Content */}
      <div className="flex-1 overflow-auto p-6 bg-gray-50">
        {children}
      </div>
    </div>
  );
}