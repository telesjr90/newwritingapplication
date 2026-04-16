import { useState, useEffect, useCallback, useRef } from 'react';

interface PreferencesOptions<T extends Record<string, any>> {
  storageKey?: string;
  defaults?: Partial<T>;
  onUpdate?: (preferences: T) => void;
  syncToServer?: boolean;
  serverEndpoint?: string;
  debounceTime?: number;
  validatePreferences?: (preferences: T) => boolean;
  migratePreferences?: (oldPreferences: any) => T;
  version?: number;
}

interface PreferencesState<T> {
  preferences: T;
  isLoading: boolean;
  error: Error | null;
  isSyncing: boolean;
}

export function usePreferences<T extends Record<string, any>>({
  storageKey = 'user_preferences',
  defaults = {} as Partial<T>,
  onUpdate,
  syncToServer = false,
  serverEndpoint,
  debounceTime = 1000,
  validatePreferences,
  migratePreferences,
  version = 1,
}: PreferencesOptions<T>) {
  const [state, setState] = useState<PreferencesState<T>>({
    preferences: defaults as T,
    isLoading: true,
    error: null,
    isSyncing: false,
  });

  const timeoutRef = useRef<NodeJS.Timeout>();
  const isMountedRef = useRef(true);

  // Load preferences from storage
  const loadPreferences = useCallback(async () => {
    try {
      const stored = localStorage.getItem(storageKey);
      if (!stored) {
        setState((prev) => ({
          ...prev,
          preferences: defaults as T,
          isLoading: false,
        }));
        return;
      }

      const parsed = JSON.parse(stored);

      // Version check and migration
      if (parsed.version !== version && migratePreferences) {
        const migrated = migratePreferences(parsed);
        if (validatePreferences && !validatePreferences(migrated)) {
          throw new Error('Invalid preferences after migration');
        }
        setState((prev) => ({
          ...prev,
          preferences: migrated,
          isLoading: false,
        }));
        return;
      }

      // Validate preferences
      if (validatePreferences && !validatePreferences(parsed)) {
        throw new Error('Invalid preferences');
      }

      setState((prev) => ({
        ...prev,
        preferences: parsed,
        isLoading: false,
      }));
    } catch (error) {
      console.error('Failed to load preferences:', error);
      setState((prev) => ({
        ...prev,
        preferences: defaults as T,
        error: error instanceof Error ? error : new Error(String(error)),
        isLoading: false,
      }));
    }
  }, [storageKey, defaults, validatePreferences, migratePreferences, version]);

  // Save preferences to storage
  const savePreferences = useCallback(
    async (newPreferences: T) => {
      try {
        // Validate preferences before saving
        if (validatePreferences && !validatePreferences(newPreferences)) {
          throw new Error('Invalid preferences');
        }

        const preferencesWithVersion = {
          ...newPreferences,
          version,
        };

        localStorage.setItem(storageKey, JSON.stringify(preferencesWithVersion));

        if (syncToServer && serverEndpoint) {
          setState((prev) => ({ ...prev, isSyncing: true }));
          await fetch(serverEndpoint, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(preferencesWithVersion),
          });
          if (isMountedRef.current) {
            setState((prev) => ({ ...prev, isSyncing: false }));
          }
        }

        onUpdate?.(newPreferences);
      } catch (error) {
        console.error('Failed to save preferences:', error);
        if (isMountedRef.current) {
          setState((prev) => ({
            ...prev,
            error: error instanceof Error ? error : new Error(String(error)),
            isSyncing: false,
          }));
        }
      }
    },
    [storageKey, syncToServer, serverEndpoint, onUpdate, validatePreferences, version]
  );

  // Update preferences with debounce
  const updatePreferences = useCallback(
    (updater: (prev: T) => T) => {
      setState((prev) => {
        const newPreferences = updater(prev.preferences);
        
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }

        timeoutRef.current = setTimeout(() => {
          if (isMountedRef.current) {
            savePreferences(newPreferences);
          }
        }, debounceTime);

        return {
          ...prev,
          preferences: newPreferences,
        };
      });
    },
    [savePreferences, debounceTime]
  );

  // Reset preferences to defaults
  const resetPreferences = useCallback(() => {
    updatePreferences(() => defaults as T);
  }, [defaults, updatePreferences]);

  // Load preferences on mount
  useEffect(() => {
    loadPreferences();
  }, [loadPreferences]);

  // Cleanup
  useEffect(() => {
    return () => {
      isMountedRef.current = false;
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return {
    preferences: state.preferences,
    isLoading: state.isLoading,
    error: state.error,
    isSyncing: state.isSyncing,
    updatePreferences,
    resetPreferences,
    savePreferences,
  };
}

// Helper HOC for components that need preferences
export function withPreferences<P extends object, T extends Record<string, any>>(
  WrappedComponent: React.ComponentType<P>,
  options: PreferencesOptions<T>
) {
  return function WithPreferencesWrapper(props: P) {
    const preferences = usePreferences(options);
    return <WrappedComponent {...props} preferences={preferences} />;
  };
} 