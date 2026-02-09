// src/context/PreviewContext.tsx

import React, { createContext, useContext, useState, ReactNode, useCallback } from 'react';
import { GeneratedFile } from '../types/ai.types';

export type DeviceType = 'mobile' | 'tablet' | 'desktop';
export type ViewMode = 'preview' | 'code' | 'split';

interface PreviewContextType {
  files: GeneratedFile[];
  currentFile: GeneratedFile | null;
  deviceType: DeviceType;
  viewMode: ViewMode;
  isRefreshing: boolean;
  scale: number;
  setFiles: (files: GeneratedFile[]) => void;
  setCurrentFile: (file: GeneratedFile | null) => void;
  setDeviceType: (type: DeviceType) => void;
  setViewMode: (mode: ViewMode) => void;
  setScale: (scale: number) => void;
  refreshPreview: () => void;
  clearPreview: () => void;
  getFileByPath: (path: string) => GeneratedFile | undefined;
  nextDevice: () => void;
  previousDevice: () => void;
}

const PreviewContext = createContext<PreviewContextType | undefined>(undefined);

interface PreviewProviderProps {
  children: ReactNode;
}

const DEVICE_ORDER: DeviceType[] = ['mobile', 'tablet', 'desktop'];

export function PreviewProvider({ children }: PreviewProviderProps) {
  const [files, setFilesState] = useState<GeneratedFile[]>([]);
  const [currentFile, setCurrentFile] = useState<GeneratedFile | null>(null);
  const [deviceType, setDeviceTypeState] = useState<DeviceType>('desktop');
  const [viewMode, setViewMode] = useState<ViewMode>('preview');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [scale, setScale] = useState(1);

  const setFiles = useCallback((newFiles: GeneratedFile[]) => {
    setFilesState(newFiles);
    
    // Auto-select App.tsx or first file
    const appFile = newFiles.find(f => f.path.includes('App.tsx'));
    const firstFile = newFiles[0];
    setCurrentFile(appFile || firstFile || null);
  }, []);

  const setDeviceType = useCallback((type: DeviceType) => {
    setDeviceTypeState(type);
  }, []);

  const nextDevice = useCallback(() => {
    const currentIndex = DEVICE_ORDER.indexOf(deviceType);
    const nextIndex = (currentIndex + 1) % DEVICE_ORDER.length;
    setDeviceTypeState(DEVICE_ORDER[nextIndex]);
  }, [deviceType]);

  const previousDevice = useCallback(() => {
    const currentIndex = DEVICE_ORDER.indexOf(deviceType);
    const prevIndex = (currentIndex - 1 + DEVICE_ORDER.length) % DEVICE_ORDER.length;
    setDeviceTypeState(DEVICE_ORDER[prevIndex]);
  }, [deviceType]);

  const refreshPreview = useCallback(() => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
    }, 500);
  }, []);

  const clearPreview = useCallback(() => {
    setFilesState([]);
    setCurrentFile(null);
    setDeviceTypeState('desktop');
    setViewMode('preview');
    setScale(1);
  }, []);

  const getFileByPath = useCallback((path: string): GeneratedFile | undefined => {
    return files.find(f => f.path === path);
  }, [files]);

  const value: PreviewContextType = {
    files,
    currentFile,
    deviceType,
    viewMode,
    isRefreshing,
    scale,
    setFiles,
    setCurrentFile,
    setDeviceType,
    setViewMode,
    setScale,
    refreshPreview,
    clearPreview,
    getFileByPath,
    nextDevice,
    previousDevice,
  };

  return <PreviewContext.Provider value={value}>{children}</PreviewContext.Provider>;
}

export function usePreview(): PreviewContextType {
  const context = useContext(PreviewContext);
  if (!context) {
    throw new Error('usePreview must be used within PreviewProvider');
  }
  return context;
}

export default PreviewContext;