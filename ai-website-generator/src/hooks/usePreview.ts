// src/hooks/usePreview.ts

import { useState, useCallback, useEffect } from 'react';
import { GeneratedFile } from '../types/ai.types';

export type DeviceType = 'mobile' | 'tablet' | 'desktop';
export type ViewMode = 'preview' | 'code' | 'split';

interface PreviewState {
  files: GeneratedFile[];
  currentFile: GeneratedFile | null;
  deviceType: DeviceType;
  viewMode: ViewMode;
  isRefreshing: boolean;
  error: string | null;
}

interface UsePreviewResult extends PreviewState {
  setFiles: (files: GeneratedFile[]) => void;
  setCurrentFile: (file: GeneratedFile | null) => void;
  setDeviceType: (type: DeviceType) => void;
  setViewMode: (mode: ViewMode) => void;
  refreshPreview: () => void;
  clearPreview: () => void;
  getFileByPath: (path: string) => GeneratedFile | undefined;
}

export function usePreview(): UsePreviewResult {
  const [state, setState] = useState<PreviewState>({
    files: [],
    currentFile: null,
    deviceType: 'desktop',
    viewMode: 'preview',
    isRefreshing: false,
    error: null,
  });

  // Set files and auto-select App.tsx or first file
  const setFiles = useCallback((files: GeneratedFile[]) => {
    const appFile = files.find(f => f.path.includes('App.tsx'));
    const firstFile = files[0];

    setState(prev => ({
      ...prev,
      files,
      currentFile: appFile || firstFile || null,
      error: null,
    }));
  }, []);

  // Set current file being viewed
  const setCurrentFile = useCallback((file: GeneratedFile | null) => {
    setState(prev => ({ ...prev, currentFile: file }));
  }, []);

  // Change device type for responsive preview
  const setDeviceType = useCallback((type: DeviceType) => {
    setState(prev => ({ ...prev, deviceType: type }));
  }, []);

  // Change view mode (preview/code/split)
  const setViewMode = useCallback((mode: ViewMode) => {
    setState(prev => ({ ...prev, viewMode: mode }));
  }, []);

  // Refresh preview (force re-render)
  const refreshPreview = useCallback(() => {
    setState(prev => ({ ...prev, isRefreshing: true }));
    
    // Simulate refresh delay
    setTimeout(() => {
      setState(prev => ({ ...prev, isRefreshing: false }));
    }, 500);
  }, []);

  // Clear all preview data
  const clearPreview = useCallback(() => {
    setState({
      files: [],
      currentFile: null,
      deviceType: 'desktop',
      viewMode: 'preview',
      isRefreshing: false,
      error: null,
    });
  }, []);

  // Get file by path
  const getFileByPath = useCallback((path: string) => {
    return state.files.find(f => f.path === path);
  }, [state.files]);

  return {
    ...state,
    setFiles,
    setCurrentFile,
    setDeviceType,
    setViewMode,
    refreshPreview,
    clearPreview,
    getFileByPath,
  };
}

export default usePreview;