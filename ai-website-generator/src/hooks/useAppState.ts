// src/hooks/useAppState.ts

import { useApp } from '../context/AppContext';
import { useChat } from '../context/ChatContext';
import { useProject } from '../context/ProjectContext';
import { usePreview } from '../context/PreviewContext';

/**
 * Combined hook that provides access to all app contexts
 * Convenient for components that need multiple contexts
 */
export function useAppState() {
  const app = useApp();
  const chat = useChat();
  const project = useProject();
  const preview = usePreview();

  return {
    // App state
    ...app,
    
    // Chat state
    messages: chat.messages,
    isTyping: chat.isTyping,
    addUserMessage: chat.addUserMessage,
    addAssistantMessage: chat.addAssistantMessage,
    clearMessages: chat.clearMessages,
    
    // Project state
    currentProject: project.currentProject,
    projects: project.projects,
    createProject: project.createProject,
    loadProject: project.loadProject,
    saveProject: project.saveProject,
    updateProjectFiles: project.updateProjectFiles,
    
    // Preview state
    files: preview.files,
    currentFile: preview.currentFile,
    deviceType: preview.deviceType,
    viewMode: preview.viewMode,
    setFiles: preview.setFiles,
    setDeviceType: preview.setDeviceType,
    setViewMode: preview.setViewMode,
    refreshPreview: preview.refreshPreview,
  };
}

export default useAppState;