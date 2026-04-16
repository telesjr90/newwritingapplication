import React, { useCallback, useEffect, useState } from 'react';
import styles from './FocusMode.module.scss';

export interface FocusModeConfig {
  backgroundColor: string;
  fontFamily: string;
  fontSize: number;
  lineHeight: number;
  maxWidth: string;
  theme: 'light' | 'dark';
}

interface FocusModeProps {
  initialConfig?: Partial<FocusModeConfig>;
  onConfigChange?: (config: FocusModeConfig) => void;
  children: React.ReactNode;
}

const defaultConfig: FocusModeConfig = {
  backgroundColor: '#fafafa',
  fontFamily: 'Georgia, serif',
  fontSize: 16,
  lineHeight: 1.6,
  maxWidth: '800px',
  theme: 'light',
};

export const FocusMode: React.FC<FocusModeProps> = ({
  initialConfig,
  onConfigChange,
  children,
}) => {
  const [isActive, setIsActive] = useState(false);
  const [config, setConfig] = useState<FocusModeConfig>({
    ...defaultConfig,
    ...initialConfig,
  });

  const toggleFocusMode = useCallback(() => {
    setIsActive(prev => !prev);
  }, []);

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsActive(false);
      }
      if (e.ctrlKey && e.key === 'f') {
        e.preventDefault();
        toggleFocusMode();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [toggleFocusMode]);

  useEffect(() => {
    if (onConfigChange) {
      onConfigChange(config);
    }
  }, [config, onConfigChange]);

  return (
    <div className={`${styles.focusMode} ${isActive ? styles.active : ''}`}>
      {isActive && <div className={styles.overlay} />}
      <div
        className={styles.content}
        style={{
          backgroundColor: isActive ? config.backgroundColor : 'transparent',
          fontFamily: config.fontFamily,
          fontSize: `${config.fontSize}px`,
          lineHeight: config.lineHeight,
          maxWidth: isActive ? config.maxWidth : 'none',
        }}
      >
        <div className={styles.controls}>
          <button
            onClick={toggleFocusMode}
            className={styles.toggleButton}
            title={isActive ? 'Exit Focus Mode (Esc)' : 'Enter Focus Mode (Ctrl+F)'}
          >
            {isActive ? 'Exit Focus Mode' : 'Focus Mode'}
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

export const useFocusMode = (initialConfig?: Partial<FocusModeConfig>) => {
  const [config, setConfig] = useState<FocusModeConfig>({
    ...defaultConfig,
    ...initialConfig,
  });

  const updateConfig = useCallback((newConfig: Partial<FocusModeConfig>) => {
    setConfig(prev => ({ ...prev, ...newConfig }));
  }, []);

  return {
    config,
    updateConfig,
  };
};

export default FocusMode;
