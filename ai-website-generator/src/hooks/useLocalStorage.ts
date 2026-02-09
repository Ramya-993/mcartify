// src/hooks/useLocalStorage.ts

import { useState, useCallback, useEffect } from 'react';

interface UseLocalStorageResult {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
  clear: () => void;
  keys: () => string[];
}

/**
 * Hook for managing localStorage with React state
 */
export function useLocalStorage(): UseLocalStorageResult {
  const [, forceUpdate] = useState({});

  // Check if localStorage is available
  const isAvailable = useCallback((): boolean => {
    try {
      const test = '__localStorage_test__';
      localStorage.setItem(test, test);
      localStorage.removeItem(test);
      return true;
    } catch (e) {
      console.warn('localStorage is not available:', e);
      return false;
    }
  }, []);

  // Get item from localStorage
  const getItem = useCallback((key: string): string | null => {
    if (!isAvailable()) return null;

    try {
      return localStorage.getItem(key);
    } catch (error) {
      console.error(`Error getting item ${key} from localStorage:`, error);
      return null;
    }
  }, [isAvailable]);

  // Set item in localStorage
  const setItem = useCallback((key: string, value: string): void => {
    if (!isAvailable()) return;

    try {
      localStorage.setItem(key, value);
      forceUpdate({}); // Trigger re-render
    } catch (error) {
      console.error(`Error setting item ${key} in localStorage:`, error);
      
      // Handle quota exceeded error
      if (error instanceof Error && error.name === 'QuotaExceededError') {
        console.warn('localStorage quota exceeded. Consider clearing old data.');
      }
    }
  }, [isAvailable]);

  // Remove item from localStorage
  const removeItem = useCallback((key: string): void => {
    if (!isAvailable()) return;

    try {
      localStorage.removeItem(key);
      forceUpdate({}); // Trigger re-render
    } catch (error) {
      console.error(`Error removing item ${key} from localStorage:`, error);
    }
  }, [isAvailable]);

  // Clear all localStorage
  const clear = useCallback((): void => {
    if (!isAvailable()) return;

    try {
      localStorage.clear();
      forceUpdate({}); // Trigger re-render
    } catch (error) {
      console.error('Error clearing localStorage:', error);
    }
  }, [isAvailable]);

  // Get all keys
  const keys = useCallback((): string[] => {
    if (!isAvailable()) return [];

    try {
      return Object.keys(localStorage);
    } catch (error) {
      console.error('Error getting localStorage keys:', error);
      return [];
    }
  }, [isAvailable]);

  return {
    getItem,
    setItem,
    removeItem,
    clear,
    keys,
  };
}

/**
 * Hook for managing a specific localStorage item with type safety
 */
export function useLocalStorageState<T>(
  key: string,
  initialValue: T
): [T, (value: T | ((prev: T) => T)) => void, () => void] {
  const { getItem, setItem, removeItem } = useLocalStorage();

  // Initialize state
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(`Error parsing localStorage item ${key}:`, error);
      return initialValue;
    }
  });

  // Update localStorage and state
  const setValue = useCallback(
    (value: T | ((prev: T) => T)) => {
      try {
        const valueToStore = value instanceof Function ? value(storedValue) : value;
        setStoredValue(valueToStore);
        setItem(key, JSON.stringify(valueToStore));
      } catch (error) {
        console.error(`Error setting localStorage item ${key}:`, error);
      }
    },
    [key, storedValue, setItem]
  );

  // Remove from localStorage and reset to initial value
  const removeValue = useCallback(() => {
    try {
      removeItem(key);
      setStoredValue(initialValue);
    } catch (error) {
      console.error(`Error removing localStorage item ${key}:`, error);
    }
  }, [key, initialValue, removeItem]);

  return [storedValue, setValue, removeValue];
}

/**
 * Hook for syncing state across browser tabs
 */
export function useLocalStorageSync<T>(
  key: string,
  initialValue: T
): [T, (value: T) => void] {
  const [storedValue, setStoredValue] = useLocalStorageState<T>(key, initialValue);

  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === key && e.newValue !== null) {
        try {
          setStoredValue(JSON.parse(e.newValue));
        } catch (error) {
          console.error(`Error syncing localStorage item ${key}:`, error);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [key, setStoredValue]);

  return [storedValue, setStoredValue];
}

export default useLocalStorage;