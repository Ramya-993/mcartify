// src/components/modals/CodeExportModal.tsx

import React, { useState } from 'react';
import { X, Download, FileJson, Archive, Copy } from 'lucide-react';
import { GeneratedFile } from '../../types/ai.types';
import { useCodeExport } from '../../hooks/useCodeExport';
import { DownloadHelper } from '../../utils/downloadHelper';

interface CodeExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  files: GeneratedFile[];
}

export default function CodeExportModal({ isOpen, onClose, files }: CodeExportModalProps) {
  const { isExporting, exportAsZip, downloadFile } = useCodeExport();
  const [format, setFormat] = useState<'zip' | 'individual' | 'json'>('individual');

  if (!isOpen) return null;

  const handleExport = async () => {
    if (format === 'zip') {
      await exportAsZip(files);
    } else if (format === 'individual') {
      files.forEach(file => {
        const filename = file.path.split('/').pop() || 'file.ts';
        downloadFile(file.content, filename);
      });
    } else if (format === 'json') {
      const allCode = JSON.stringify(files, null, 2);
      downloadFile(allCode, 'website-files.json');
    }
    onClose();
  };

  const handleCopyAll = async () => {
    const allCode = files.map(f => `// ${f.path}\n${f.content}`).join('\n\n---\n\n');
    await DownloadHelper.copyToClipboard(allCode);
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg max-w-md w-full p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Download className="w-5 h-5 text-green-600" />
            <h2 className="text-xl font-bold">Export Code</h2>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Export Format Selection */}
        <div className="space-y-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Export Format
            </label>
            <div className="space-y-2">
              <label className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="radio"
                  value="individual"
                  checked={format === 'individual'}
                  onChange={(e) => setFormat(e.target.value as any)}
                  className="w-4 h-4"
                />
                <div>
                  <p className="font-medium text-sm">Individual Files</p>
                  <p className="text-xs text-gray-500">Download each file separately</p>
                </div>
              </label>

              <label className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="radio"
                  value="zip"
                  checked={format === 'zip'}
                  onChange={(e) => setFormat(e.target.value as any)}
                  className="w-4 h-4"
                />
                <div>
                  <Archive className="w-4 h-4 inline mr-2 text-blue-600" />
                  <p className="font-medium text-sm">ZIP Archive</p>
                  <p className="text-xs text-gray-500">All files in one ZIP file</p>
                </div>
              </label>

              <label className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="radio"
                  value="json"
                  checked={format === 'json'}
                  onChange={(e) => setFormat(e.target.value as any)}
                  className="w-4 h-4"
                />
                <div>
                  <FileJson className="w-4 h-4 inline mr-2 text-purple-600" />
                  <p className="font-medium text-sm">JSON Format</p>
                  <p className="text-xs text-gray-500">Export as JSON structure</p>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* File Count Info */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-6">
          <p className="text-sm text-blue-900">
            <span className="font-semibold">{files.length}</span> files will be exported
          </p>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            onClick={handleCopyAll}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
          >
            <Copy className="w-4 h-4" />
            <span className="text-sm font-medium">Copy All</span>
          </button>
          <button
            onClick={handleExport}
            disabled={isExporting}
            className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2 font-medium"
          >
            {isExporting ? (
              <>
                <span className="animate-spin">⏳</span>
                Exporting...
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                Export
              </>
            )}
          </button>
        </div>

        <button
          onClick={onClose}
          className="w-full mt-3 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
