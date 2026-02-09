// src/context/AppContext.tsx

import React, { createContext, useContext, useState, ReactNode } from 'react';

interface AppState {
  apiKey: string | null;
  isApiKeyConfigured: boolean;
  isSidebarOpen: boolean;
  isLoading: boolean;
  error: string | null;
}

interface AppContextType extends AppState {
  setApiKey: (key: string) => void;
  toggleSidebar: () => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

interface AppProviderProps {
  children: ReactNode;
}

export function AppProvider({ children }: AppProviderProps) {
  const [apiKey, setApiKeyState] = useState<string | null>(() => {
    return import.meta.env.VITE_OPENAI_API_KEY || localStorage.getItem('openai_api_key');
  });

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setErrorState] = useState<string | null>(null);

  const setApiKey = (key: string) => {
    setApiKeyState(key);
    localStorage.setItem('openai_api_key', key);
  };

  const toggleSidebar = () => {
    setIsSidebarOpen(prev => !prev);
  };

  const setLoading = (loading: boolean) => {
    setIsLoading(loading);
  };

  const setError = (error: string | null) => {
    setErrorState(error);
  };

  const clearError = () => {
    setErrorState(null);
  };

  const value: AppContextType = {
    apiKey,
    isApiKeyConfigured: !!apiKey,
    isSidebarOpen,
    isLoading,
    error,
    setApiKey,
    toggleSidebar,
    setLoading,
    setError,
    clearError,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextType {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}

export default AppContext;