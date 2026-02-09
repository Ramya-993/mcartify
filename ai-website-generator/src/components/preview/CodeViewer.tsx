// src/components/preview/CodeViewer.tsx - ENHANCED VERSION

import React, { useState, useMemo } from 'react';
import { 
  Copy, Check, ChevronDown, ChevronRight, Download, 
  FileText, Folder, FolderOpen, Search, X 
} from 'lucide-react';

interface GeneratedFile {
  path: string;
  content: string;
  language: string;
}

interface CodeViewerProps {
  files: GeneratedFile[];
}

interface FileNode {
  name: string;
  path: string;
  type: 'file' | 'folder';
  children?: FileNode[];
  file?: GeneratedFile;
}

export default function CodeViewer({ files }: CodeViewerProps) {
  const [selectedFile, setSelectedFile] = useState<string>(files[0]?.path || '');
  const [copiedFile, setCopiedFile] = useState<string | null>(null);
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(
    new Set(['src', 'src/pages', 'src/components', 'src/context', 'src/types', 'src/data', 'src/lib'])
  );
  const [searchQuery, setSearchQuery] = useState('');

  // Build file tree structure
  const fileTree = useMemo(() => {
    return buildFileTree(files);
  }, [files]);

  // Filter files based on search
  const filteredFiles = useMemo(() => {
    if (!searchQuery) return files;
    return files.filter(file => 
      file.path.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [files, searchQuery]);

  if (files.length === 0) {
    return <EmptyState />;
  }

  const currentFile = files.find((f) => f.path === selectedFile) || files[0];

  const handleCopy = async (content: string, path: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedFile(path);
      setTimeout(() => setCopiedFile(null), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const handleDownloadAll = () => {
    let downloadText = '// ========================================\n';
    downloadText += '// AI GENERATED PROJECT FILES\n';
    downloadText += '// ========================================\n\n';
    
    files.forEach(file => {
      downloadText += `\n\n// =====================================\n`;
      downloadText += `// FILE: ${file.path}\n`;
      downloadText += `// =====================================\n\n`;
      downloadText += file.content;
    });
    
    const blob = new Blob([downloadText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'generated-project.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const toggleFolder = (path: string) => {
    const newExpanded = new Set(expandedFolders);
    if (newExpanded.has(path)) {
      newExpanded.delete(path);
    } else {
      newExpanded.add(path);
    }
    setExpandedFolders(newExpanded);
  };

  return (
    <div className="flex h-full bg-white rounded-lg shadow-lg overflow-hidden">
      {/* File Tree Sidebar */}
      <div className="w-80 border-r border-gray-200 flex flex-col bg-gray-50">
        {/* Sidebar Header */}
        <div className="p-4 border-b bg-white sticky top-0 z-10">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-semibold text-gray-900">Project Files</h3>
              <p className="text-xs text-gray-500">{files.length} files</p>
            </div>
            <button
              onClick={handleDownloadAll}
              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
              title="Download All"
            >
              <Download className="w-4 h-4" />
            </button>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search files..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-8 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* File Tree */}
        <div className="flex-1 overflow-y-auto p-2">
          {searchQuery ? (
            // Search Results View
            <div className="space-y-1">
              {filteredFiles.map(file => (
                <button
                  key={file.path}
                  onClick={() => setSelectedFile(file.path)}
                  className={`w-full text-left px-3 py-2 rounded text-sm transition-colors flex items-center gap-2 ${
                    selectedFile === file.path
                      ? 'bg-blue-100 text-blue-700 font-medium'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <FileIcon filename={file.path} />
                  <span className="truncate">{file.path}</span>
                </button>
              ))}
              {filteredFiles.length === 0 && (
                <div className="text-center py-8 text-gray-500 text-sm">
                  No files found
                </div>
              )}
            </div>
          ) : (
            // Tree View
            <FileTreeNode
              node={fileTree}
              selectedFile={selectedFile}
              expandedFolders={expandedFolders}
              onSelectFile={setSelectedFile}
              onToggleFolder={toggleFolder}
              level={0}
            />
          )}
        </div>
      </div>

      {/* Code Display */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* File Header */}
        <div className="px-6 py-3 border-b border-gray-200 flex items-center justify-between bg-gray-50 sticky top-0 z-10">
          <div className="flex items-center gap-3 min-w-0">
            <FileIcon filename={currentFile.path} />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-sm font-mono text-gray-900 truncate">
                  {currentFile.path}
                </span>
                <span className="text-xs px-2 py-0.5 bg-gray-200 text-gray-700 rounded">
                  {currentFile.language}
                </span>
              </div>
              <span className="text-xs text-gray-500">
                {currentFile.content.split('\n').length} lines • {formatBytes(currentFile.content.length)}
              </span>
            </div>
          </div>
          <button
            onClick={() => handleCopy(currentFile.content, currentFile.path)}
            className="px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-200 rounded-lg flex items-center gap-2 transition-colors shrink-0"
          >
            {copiedFile === currentFile.path ? (
              <>
                <Check className="w-4 h-4 text-green-600" />
                <span className="text-green-600">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                Copy
              </>
            )}
          </button>
        </div>

        {/* Code Content with Syntax Highlighting */}
        <div className="flex-1 overflow-auto bg-gray-900">
          <CodeDisplay content={currentFile.content} language={currentFile.language} />
        </div>
      </div>
    </div>
  );
}

// File Tree Node Component
interface FileTreeNodeProps {
  node: FileNode;
  selectedFile: string;
  expandedFolders: Set<string>;
  onSelectFile: (path: string) => void;
  onToggleFolder: (path: string) => void;
  level: number;
}

function FileTreeNode({ 
  node, 
  selectedFile, 
  expandedFolders, 
  onSelectFile, 
  onToggleFolder,
  level 
}: FileTreeNodeProps) {
  const isExpanded = expandedFolders.has(node.path);

  if (node.type === 'file') {
    return (
      <button
        onClick={() => onSelectFile(node.path)}
        className={`w-full text-left px-3 py-1.5 rounded text-sm transition-colors flex items-center gap-2 ${
          selectedFile === node.path
            ? 'bg-blue-100 text-blue-700 font-medium'
            : 'text-gray-700 hover:bg-gray-100'
        }`}
        style={{ paddingLeft: `${(level + 1) * 12 + 12}px` }}
      >
        <FileIcon filename={node.name} />
        <span className="truncate">{node.name}</span>
      </button>
    );
  }

  return (
    <div>
      <button
        onClick={() => onToggleFolder(node.path)}
        className="w-full text-left px-3 py-1.5 text-sm flex items-center gap-2 text-gray-700 hover:bg-gray-100 rounded transition-colors"
        style={{ paddingLeft: `${level * 12 + 12}px` }}
      >
        {isExpanded ? (
          <ChevronDown className="w-4 h-4 shrink-0" />
        ) : (
          <ChevronRight className="w-4 h-4 shrink-0" />
        )}
        {isExpanded ? (
          <FolderOpen className="w-4 h-4 text-blue-500 shrink-0" />
        ) : (
          <Folder className="w-4 h-4 text-blue-500 shrink-0" />
        )}
        <span className="font-medium truncate">{node.name}</span>
        <span className="text-xs text-gray-500 ml-auto">
          {node.children?.length || 0}
        </span>
      </button>
      {isExpanded && node.children && (
        <div>
          {node.children.map((child) => (
            <FileTreeNode
              key={child.path}
              node={child}
              selectedFile={selectedFile}
              expandedFolders={expandedFolders}
              onSelectFile={onSelectFile}
              onToggleFolder={onToggleFolder}
              level={level + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// Code Display with Basic Syntax Highlighting
function CodeDisplay({ content, language }: { content: string; language: string }) {
  const lines = content.split('\n');

  return (
    <pre className="p-6 text-sm font-mono leading-relaxed">
      <code className="text-gray-100">
        {lines.map((line, i) => (
          <div key={i} className="flex">
            <span className="select-none text-gray-600 w-12 text-right pr-4 shrink-0">
              {i + 1}
            </span>
            <span className="flex-1">{line || ' '}</span>
          </div>
        ))}
      </code>
    </pre>
  );
}

// File Icon Component
function FileIcon({ filename }: { filename: string }) {
  const ext = filename.split('.').pop()?.toLowerCase();
  
  const iconMap: Record<string, { icon: string; color: string }> = {
    tsx: { icon: '⚛️', color: 'text-blue-500' },
    ts: { icon: '🔷', color: 'text-blue-600' },
    jsx: { icon: '⚛️', color: 'text-cyan-500' },
    js: { icon: '📜', color: 'text-yellow-500' },
    json: { icon: '📋', color: 'text-yellow-600' },
    css: { icon: '🎨', color: 'text-pink-500' },
    html: { icon: '🌐', color: 'text-orange-500' },
    md: { icon: '📝', color: 'text-gray-500' },
  };

  const config = iconMap[ext || ''] || { icon: '📄', color: 'text-gray-400' };

  return <span className={`text-base ${config.color}`}>{config.icon}</span>;
}

// Empty State
function EmptyState() {
  return (
    <div className="flex items-center justify-center h-full bg-gray-50">
      <div className="text-center text-gray-500">
        <FileText className="w-16 h-16 mx-auto mb-4 text-gray-300" />
        <p className="text-lg font-semibold mb-2">No files generated yet</p>
        <p className="text-sm">Generate a website to view the code</p>
      </div>
    </div>
  );
}

// Utility Functions
function buildFileTree(files: GeneratedFile[]): FileNode {
  const root: FileNode = {
    name: 'root',
    path: '',
    type: 'folder',
    children: [],
  };

  files.forEach((file) => {
    const parts = file.path.split('/');
    let current = root;

    parts.forEach((part, index) => {
      const isFile = index === parts.length - 1;
      const path = parts.slice(0, index + 1).join('/');

      if (!current.children) {
        current.children = [];
      }

      let child = current.children.find((c) => c.name === part);

      if (!child) {
        child = {
          name: part,
          path,
          type: isFile ? 'file' : 'folder',
          children: isFile ? undefined : [],
          file: isFile ? file : undefined,
        };
        current.children.push(child);
      }

      if (!isFile) {
        current = child;
      }
    });
  });

  // Sort: folders first, then files, alphabetically
  const sortNodes = (nodes: FileNode[]) => {
    nodes.sort((a, b) => {
      if (a.type !== b.type) {
        return a.type === 'folder' ? -1 : 1;
      }
      return a.name.localeCompare(b.name);
    });
    nodes.forEach((node) => {
      if (node.children) {
        sortNodes(node.children);
      }
    });
  };

  if (root.children) {
    sortNodes(root.children);
  }

  return root;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}