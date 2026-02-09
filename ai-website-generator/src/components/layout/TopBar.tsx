// src/components/layout/TopBar.tsx

import React from 'react';
import { ShoppingCart, Settings, Download, Trash2, Save } from 'lucide-react';
import DeployButton from '../deployment/DeployButton';
import type { GeneratedFile } from '../../types';

interface TopBarProps {
  onClear?: () => void;
  onExport?: () => void;
  onSave?: () => void;
  onSettings?: () => void;
  generatedFiles?: GeneratedFile[];
}

export default function TopBar({
  onClear,
  onExport,
  onSave,
  onSettings,
  generatedFiles = [],
}: TopBarProps) {
  return (
    <div className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between shadow-sm">
      {/* Logo and Title */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
          <ShoppingCart className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-gray-900">mCartify</h1>
          <p className="text-xs text-gray-500">AI-Powered E-commerce Builder</p>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2">
        {/* Deploy Button - Prominent position */}
        <DeployButton files={generatedFiles} disabled={generatedFiles.length === 0} />
        <div className="w-px h-6 bg-gray-300" />
        <button
          onClick={onSave}
          className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg flex items-center gap-2 transition-colors"
          title="Save Project"
        >
          <Save className="w-4 h-4" />
          Save
        </button>

        <button
          onClick={onExport}
          className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg flex items-center gap-2 transition-colors"
          title="Export Code"
        >
          <Download className="w-4 h-4" />
          Export
        </button>

        <button
          onClick={onSettings}
          className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg flex items-center gap-2 transition-colors"
          title="Settings"
        >
          <Settings className="w-4 h-4" />
        </button>

        <div className="w-px h-6 bg-gray-300" />

        <button
          onClick={onClear}
          className="px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg flex items-center gap-2 transition-colors"
          title="Clear Chat"
        >
          <Trash2 className="w-4 h-4" />
          Clear
        </button>
      </div>
    </div>
  );
}