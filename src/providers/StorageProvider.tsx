import React, { createContext, useCallback, useContext, useState } from 'react';

interface StorageContextType {
  getItem: <T>(key: string) => T | null;
  setItem: <T>(key: string, value: T) => void;
  removeItem: (key: string) => void;
  clear: () => void;
  isLoading: boolean;
  error: string | null;
}

const StorageContext = createContext<StorageContextType | undefined>(undefined);

export const useStorage = () => {
  const context = useContext(StorageContext);
  if (!context) {
    throw new Error('useStorage must be used within a StorageProvider');
  }
  return context;
};

interface StorageProviderProps {
  children: React.ReactNode;
}

export const StorageProvider: React.FC<StorageProviderProps> = ({ children }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getItem = useCallback(<T,>(key: string): T | null => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : null;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to get item from storage');
      return null;
    }
  }, []);

  const setItem = useCallback(<T,>(key: string, value: T): void => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save item to storage');
    }
  }, []);

  const removeItem = useCallback((key: string): void => {
    try {
      localStorage.removeItem(key);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove item from storage');
    }
  }, []);

  const clear = useCallback((): void => {
    try {
      localStorage.clear();
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to clear storage');
    }
  }, []);

  const value = {
    getItem,
    setItem,
    removeItem,
    clear,
    isLoading,
    error,
  };

  return <StorageContext.Provider value={value}>{children}</StorageContext.Provider>;
};
