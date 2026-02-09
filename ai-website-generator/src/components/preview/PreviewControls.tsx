// src/components/preview/PreviewControls.tsx

import React from 'react';
import { Monitor, Tablet, Smartphone, Code, Eye } from 'lucide-react';

interface PreviewControlsProps {
  viewMode: 'preview' | 'code';
  deviceType: 'mobile' | 'tablet' | 'desktop';
  onViewModeChange: (mode: 'preview' | 'code') => void;
  onDeviceChange: (device: 'mobile' | 'tablet' | 'desktop') => void;
}

export default function PreviewControls({
  viewMode,
  deviceType,
  onViewModeChange,
  onDeviceChange,
}: PreviewControlsProps) {
  return (
    <div className="flex items-center gap-3">
      {/* Device Toggle */}
      <div className="flex gap-1 p-1 bg-gray-100 rounded-lg">
        <button
          onClick={() => onDeviceChange('mobile')}
          className={`p-2 rounded transition-colors ${
            deviceType === 'mobile'
              ? 'bg-white shadow-sm text-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
          title="Mobile View"
        >
          <Smartphone className="w-4 h-4" />
        </button>
        <button
          onClick={() => onDeviceChange('tablet')}
          className={`p-2 rounded transition-colors ${
            deviceType === 'tablet'
              ? 'bg-white shadow-sm text-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
          title="Tablet View"
        >
          <Tablet className="w-4 h-4" />
        </button>
        <button
          onClick={() => onDeviceChange('desktop')}
          className={`p-2 rounded transition-colors ${
            deviceType === 'desktop'
              ? 'bg-white shadow-sm text-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
          title="Desktop View"
        >
          <Monitor className="w-4 h-4" />
        </button>
      </div>

      {/* View Mode Toggle */}
      <div className="flex gap-1 p-1 bg-gray-100 rounded-lg">
        <button
          onClick={() => onViewModeChange('preview')}
          className={`px-3 py-2 rounded text-sm font-medium transition-colors flex items-center gap-2 ${
            viewMode === 'preview'
              ? 'bg-white shadow-sm text-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <Eye className="w-4 h-4" />
          Preview
        </button>
        <button
          onClick={() => onViewModeChange('code')}
          className={`px-3 py-2 rounded text-sm font-medium transition-colors flex items-center gap-2 ${
            viewMode === 'code'
              ? 'bg-white shadow-sm text-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <Code className="w-4 h-4" />
          Code
        </button>
      </div>
    </div>
  );
}