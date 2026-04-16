import React, { createContext, useContext, useEffect, useState } from 'react';

interface AccessibilityConfig {
  announceChanges: boolean;
  focusMode: 'auto' | 'manual';
  screenReaderMode: boolean;
  highContrast: boolean;
  reducedMotion: boolean;
}

interface AccessibilityContextType {
  config: AccessibilityConfig;
  updateConfig: (updates: Partial<AccessibilityConfig>) => void;
  announce: (message: string, priority?: 'polite' | 'assertive') => void;
  setFocus: (elementId: string) => void;
}

const defaultConfig: AccessibilityConfig = {
  announceChanges: true,
  focusMode: 'auto',
  screenReaderMode: false,
  highContrast: false,
  reducedMotion: false,
};

const AccessibilityContext = createContext<
  AccessibilityContextType | undefined
>(undefined);

export const AccessibilityProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [config, setConfig] = useState<AccessibilityConfig>(defaultConfig);
  const [announcements, setAnnouncements] = useState<string[]>([]);

  useEffect(() => {
    // Check system preferences
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setConfig(prev => ({
      ...prev,
      reducedMotion: mediaQuery.matches,
    }));

    const highContrastQuery = window.matchMedia('(forced-colors: active)');
    setConfig(prev => ({
      ...prev,
      highContrast: highContrastQuery.matches,
    }));

    // Listen for changes
    const handleMotionChange = (e: MediaQueryListEvent) => {
      setConfig(prev => ({
        ...prev,
        reducedMotion: e.matches,
      }));
    };

    const handleContrastChange = (e: MediaQueryListEvent) => {
      setConfig(prev => ({
        ...prev,
        highContrast: e.matches,
      }));
    };

    mediaQuery.addEventListener('change', handleMotionChange);
    highContrastQuery.addEventListener('change', handleContrastChange);

    return () => {
      mediaQuery.removeEventListener('change', handleMotionChange);
      highContrastQuery.removeEventListener('change', handleContrastChange);
    };
  }, []);

  const updateConfig = (updates: Partial<AccessibilityConfig>) => {
    setConfig(prev => ({
      ...prev,
      ...updates,
    }));
  };

  const announce = (
    message: string,
    priority: 'polite' | 'assertive' = 'polite'
  ) => {
    if (config.announceChanges) {
      setAnnouncements(prev => [...prev, message]);
      // Clean up old announcements
      setTimeout(() => {
        setAnnouncements(prev => prev.filter(a => a !== message));
      }, 3000);
    }
  };

  const setFocus = (elementId: string) => {
    if (config.focusMode === 'auto') {
      const element = document.getElementById(elementId);
      if (element) {
        element.focus();
      }
    }
  };

  return (
    <AccessibilityContext.Provider
      value={{ config, updateConfig, announce, setFocus }}
    >
      {children}
      {/* Announcements for screen readers */}
      <div className="sr-only" aria-live="polite" role="status">
        {announcements.map((msg, i) => (
          <div key={i}>{msg}</div>
        ))}
      </div>
    </AccessibilityContext.Provider>
  );
};

export const useAccessibility = () => {
  const context = useContext(AccessibilityContext);
  if (!context) {
    throw new Error(
      'useAccessibility must be used within an AccessibilityProvider'
    );
  }
  return context;
};
