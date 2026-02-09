// src/components/preview/LivePreview.tsx
// Simplified version - WebContainer and execution removed

import React, { useRef, useState } from 'react';
import { AlertCircle, ExternalLink, RefreshCw } from 'lucide-react';

interface GeneratedFile {
  path: string;
  content: string;
  language: string;
}

interface LivePreviewProps {
  files: GeneratedFile[];
  deviceType: 'mobile' | 'tablet' | 'desktop';
}

export default function LivePreview({ files, deviceType }: LivePreviewProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [status, setStatus] = useState<'ready' | 'error'>('ready');
  const [errorMessage, setErrorMessage] = useState<string>('');

  if (!files || files.length === 0) {
    return <EmptyState />;
  }

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header */}
      <div className="p-4 border-b bg-gray-50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h3 className="text-sm font-semibold text-gray-900">
              Live Preview
            </h3>
            {status === 'ready' && (
              <div className="flex items-center gap-2 text-xs text-green-600">
                <span className="w-2 h-2 bg-green-600 rounded-full"></span>
                Ready
              </div>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {/* Refresh handler */}}
              className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-gray-600 hover:text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <RefreshCw className="w-3 h-3" />
              Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Preview Area */}
      <div className="flex-1 relative overflow-hidden bg-gray-100">
        {status === 'error' ? (
          <ErrorState 
            message={errorMessage} 
            onRetry={() => setStatus('ready')} 
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <div 
              className={`bg-white shadow-2xl transition-all duration-300 ${getDeviceClass(deviceType)}`}
              style={{
                height: getDeviceHeight(deviceType),
                width: getDeviceWidth(deviceType),
              }}
            >
              <iframe
                ref={iframeRef}
                className="w-full h-full border-0 rounded-lg"
                title="Preview"
                sandbox="allow-scripts allow-same-origin"
              />
            </div>
          </div>
        )}
      </div>

      {/* Device Info Footer */}
      <div className="px-4 py-2 border-t bg-gray-50">
        <div className="flex items-center justify-between text-xs text-gray-600">
          <span>Device: {deviceType.charAt(0).toUpperCase() + deviceType.slice(1)}</span>
          <span>{getDeviceWidth(deviceType)} × {getDeviceHeight(deviceType)}</span>
        </div>
      </div>
    </div>
  );
}

// Device dimension helpers
function getDeviceWidth(deviceType: 'mobile' | 'tablet' | 'desktop'): string {
  switch (deviceType) {
    case 'mobile':
      return '375px';
    case 'tablet':
      return '768px';
    case 'desktop':
      return '100%';
  }
}

function getDeviceHeight(deviceType: 'mobile' | 'tablet' | 'desktop'): string {
  switch (deviceType) {
    case 'mobile':
      return '667px';
    case 'tablet':
      return '1024px';
    case 'desktop':
      return '100%';
  }
}

function getDeviceClass(deviceType: 'mobile' | 'tablet' | 'desktop'): string {
  switch (deviceType) {
    case 'mobile':
      return 'rounded-[2.5rem] border-8 border-gray-800';
    case 'tablet':
      return 'rounded-xl border-4 border-gray-800';
    case 'desktop':
      return 'rounded-lg';
  }
}

// Error State
function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-red-50 p-6">
      <div className="text-center max-w-md">
        <AlertCircle className="w-12 h-12 text-red-600 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-red-900 mb-2">Preview Error</h3>
        <p className="text-sm text-red-700 mb-4">{message}</p>
        <button
          onClick={onRetry}
          className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          Retry
        </button>
      </div>
    </div>
  );
}

// Empty State
function EmptyState() {
  return (
    <div className="flex items-center justify-center h-full bg-gray-50">
      <div className="text-center max-w-md p-8">
        <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center mx-auto mb-6 opacity-50">
          <span className="text-4xl">🎨</span>
        </div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">No Preview Yet</h3>
        <p className="text-gray-600 mb-6">
          Start chatting to generate your website. Your live preview will appear here.
        </p>
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-left">
          <p className="text-sm font-semibold text-blue-900 mb-2">💡 Quick Start</p>
          <ul className="text-xs text-blue-800 space-y-1">
            <li>1. Describe your website in the chat</li>
            <li>2. AI generates complete code</li>
            <li>3. See preview here</li>
          </ul>
        </div>
      </div>
    </div>
  );
}