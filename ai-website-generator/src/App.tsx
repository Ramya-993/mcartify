// src/App.tsx

import React, { useState, useEffect } from 'react';
import { useChat } from './context/ChatContext';
import { useProject } from './context/ProjectContext';

// Layout Components
import TopBar from './components/layout/TopBar';
import SplitView from './components/layout/SplitView';
import ChatPanel from './components/layout/ChatPanel';
import PreviewPanel from './components/layout/PreviewPanel';

// Chat Components
import ChatInterface from './components/chat/ChatInterface';

// Preview Components
import LivePreview from './components/preview/LivePreview';
import CodeViewer from './components/preview/CodeViewer';

// Hooks
import { useAIGeneration } from './hooks/useAIGeneration';

interface GeneratedFile {
  path: string;
  content: string;
  language: string;
}

export default function App() {
  // State
  const [viewMode, setViewMode] = useState<'preview' | 'code'>('preview');
  const [deviceType, setDeviceType] = useState<'mobile' | 'tablet' | 'desktop'>('desktop');
  const [generatedFiles, setGeneratedFiles] = useState<GeneratedFile[]>([]);

  // Context
  const { messages, isTyping, addMessage, clearMessages, setTyping } = useChat();
  const { currentProject, saveProject } = useProject();
  const { isGenerating, generateWebsite } = useAIGeneration();

  // 🔥 NEW: Load saved files on mount
  useEffect(() => {
    const savedFiles = localStorage.getItem('ai_generated_files');
    if (savedFiles) {
      try {
        const files = JSON.parse(savedFiles);
        setGeneratedFiles(files);
        console.log('✅ Loaded', files.length, 'files from storage');
      } catch (error) {
        console.error('Failed to load saved files:', error);
      }
    }
  }, []);

  // 🔥 NEW: Save files whenever they change
  useEffect(() => {
    if (generatedFiles.length > 0) {
      localStorage.setItem('ai_generated_files', JSON.stringify(generatedFiles));
      console.log('💾 Saved', generatedFiles.length, 'files to storage');
    }
  }, [generatedFiles]);

  // Handle sending message
  const handleSendMessage = async (content: string) => {
    // Add user message
    addMessage({
      id: Date.now().toString(),
      role: 'user',
      content,
      timestamp: new Date(),
    });

    // Set typing indicator
    setTyping(true);

    try {
      // 🔥 UPDATED: Pass generatedFiles to generateWebsite
      const response = await generateWebsite(content, messages, generatedFiles);

      if (response) {
        // Add AI response
        addMessage({
          id: Date.now().toString(),
          role: 'assistant',
          content: response.explanation,
          timestamp: new Date(),
        });

        // 🔥 UPDATE FILES (triggers useEffect that saves to localStorage)
        setGeneratedFiles(response.files);
        
        console.log('✅ Updated files:', response.files.length);
        console.log('✅ Files passed to LivePreview:', response.files.length);
      }
    } catch (error) {
      // Add error message
      addMessage({
        id: Date.now().toString(),
        role: 'assistant',
        content: 'Sorry, I encountered an error generating your website. Please try again.',
        timestamp: new Date(),
      });
    } finally {
      setTyping(false);
    }
  };

  // Handle clear chat
  const handleClear = () => {
    if (window.confirm('Are you sure you want to clear the chat and generated files?')) {
      clearMessages();
      setGeneratedFiles([]);
      localStorage.removeItem('ai_generated_files'); // 🔥 NEW: Clear storage
    }
  };

  // Handle export
  const handleExport = () => {
    if (generatedFiles.length === 0) {
      alert('No files to export yet. Generate a website first!');
      return;
    }

    // Create text file with all code
    const content = generatedFiles
      .map((file) => `// ${file.path}\n${'='.repeat(80)}\n${file.content}\n\n`)
      .join('\n');

    // Download as text file
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${currentProject?.name || 'website'}_code.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-gray-100">
      {/* Top Bar */}
      <TopBar
        onClear={handleClear}
        onExport={handleExport}
        onSave={saveProject}
        generatedFiles={generatedFiles}
      />

      {/* Main Content - Split View */}
      <div className="flex-1 overflow-hidden">
        <SplitView
          leftPanel={
            <ChatPanel>
              <ChatInterface
                messages={messages.map((msg) => ({
                  id: msg.id,
                  role: msg.role,
                  content: msg.content,
                  timestamp: msg.timestamp,
                }))}
                isTyping={isTyping || isGenerating}
                onSendMessage={handleSendMessage}
                disabled={isGenerating}
              />
            </ChatPanel>
          }
          rightPanel={
            <PreviewPanel
              viewMode={viewMode}
              deviceType={deviceType}
              onViewModeChange={setViewMode}
              onDeviceChange={setDeviceType}
            >
              {generatedFiles.length > 0 ? (
                viewMode === 'preview' ? (
                  <LivePreview files={generatedFiles} deviceType={deviceType} />
                ) : (
                  <CodeViewer files={generatedFiles} />
                )
              ) : (
                <EmptyPreview />
              )}
            </PreviewPanel>
          }
        />
      </div>
    </div>
  );
}

// Empty Preview Component
function EmptyPreview() {
  return (
    <div className="flex items-center justify-center h-full">
      <div className="text-center max-w-md">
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
            <li>1. Describe your e-commerce website in the chat</li>
            <li>2. AI will generate complete React code</li>
            <li>3. See live preview instantly</li>
            <li>4. Export or modify as needed</li>
          </ul>
        </div>
      </div>
    </div>
  );
}