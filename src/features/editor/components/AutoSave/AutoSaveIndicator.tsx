import React, { useCallback, useEffect, useState } from 'react';
import styles from './AutoSaveIndicator.module.scss';

export interface AutoSaveState {
  lastSaved: Date | null;
  status: 'saving' | 'saved' | 'error';
  pendingChanges: boolean;
  errorMessage?: string;
}

interface AutoSaveIndicatorProps {
  saveInterval?: number; // in milliseconds
  onSave?: () => Promise<void>;
  onChange?: () => void;
  className?: string;
}

export const AutoSaveIndicator: React.FC<AutoSaveIndicatorProps> = ({
  saveInterval = 10000, // 10 seconds
  onSave,
  onChange,
  className = '',
}) => {
  const [state, setState] = useState<AutoSaveState>({
    lastSaved: null,
    status: 'saved',
    pendingChanges: false,
  });

  const save = useCallback(async () => {
    if (!onSave || !state.pendingChanges) {
      return;
    }

    try {
      setState(prev => ({ ...prev, status: 'saving' }));
      await onSave();
      setState(prev => ({
        ...prev,
        status: 'saved',
        lastSaved: new Date(),
        pendingChanges: false,
      }));
    } catch (error) {
      setState(prev => ({
        ...prev,
        status: 'error',
        errorMessage: error instanceof Error ? error.message : 'Save failed',
      }));
    }
  }, [onSave, state.pendingChanges]);

  // Handle changes
  useEffect(() => {
    if (onChange) {
      const handleChange = () => {
        setState(prev => ({ ...prev, pendingChanges: true }));
        onChange();
      };
      return handleChange;
    }
  }, [onChange]);

  // Auto-save timer
  useEffect(() => {
    if (!saveInterval || !state.pendingChanges) {
      return;
    }

    const timer = setInterval(save, saveInterval);
    return () => clearInterval(timer);
  }, [save, saveInterval, state.pendingChanges]);

  // Keyboard shortcut (Ctrl+S)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === 's') {
        e.preventDefault();
        save();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [save]);

  const getStatusText = () => {
    switch (state.status) {
      case 'saving':
        return 'Saving...';
      case 'saved':
        return state.lastSaved
          ? `Last saved ${formatTimestamp(state.lastSaved)}`
          : 'All changes saved';
      case 'error':
        return `Save failed: ${state.errorMessage}`;
      default:
        return '';
    }
  };

  const getStatusIcon = () => {
    switch (state.status) {
      case 'saving':
        return '⏳';
      case 'saved':
        return '✓';
      case 'error':
        return '⚠️';
      default:
        return '';
    }
  };

  return (
    <div
      className={`${styles.autoSaveIndicator} ${className} ${state.status}`}
      title={state.status === 'error' ? state.errorMessage : undefined}
    >
      <span className={styles.statusIcon}>{getStatusIcon()}</span>
      <span className={styles.statusText}>{getStatusText()}</span>
      {state.status === 'error' && (
        <button onClick={save} className={styles.retryButton}>
          Retry
        </button>
      )}
    </div>
  );
};

// Helper function to format timestamps
const formatTimestamp = (date: Date): string => {
  const now = new Date();
  const diff = now.getTime() - date.getTime();

  if (diff < 60000) {
    // Less than 1 minute
    return 'just now';
  } else if (diff < 3600000) {
    // Less than 1 hour
    const minutes = Math.floor(diff / 60000);
    return `${minutes} minute${minutes === 1 ? '' : 's'} ago`;
  } else if (diff < 86400000) {
    // Less than 1 day
    const hours = Math.floor(diff / 3600000);
    return `${hours} hour${hours === 1 ? '' : 's'} ago`;
  } else {
    // More than 1 day
    return date.toLocaleString();
  }
};

export default AutoSaveIndicator;
