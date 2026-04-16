import React, { useCallback } from 'react';
import { FocusModeConfig } from '../FocusMode/FocusMode';
import styles from './FontControls.module.scss';

interface FontControlsProps {
  config: FocusModeConfig;
  onConfigChange: (config: Partial<FocusModeConfig>) => void;
  className?: string;
}

interface FontOption {
  label: string;
  value: string;
}

const fontOptions: FontOption[] = [
  { label: 'Georgia', value: 'Georgia, serif' },
  { label: 'Times New Roman', value: 'Times New Roman, serif' },
  { label: 'Arial', value: 'Arial, sans-serif' },
  { label: 'Helvetica', value: 'Helvetica, sans-serif' },
  { label: 'Courier New', value: 'Courier New, monospace' },
];

export const FontControls: React.FC<FontControlsProps> = ({
  config,
  onConfigChange,
  className = '',
}) => {
  const handleFontSizeChange = useCallback(
    (delta: number) => {
      const newSize = Math.max(8, Math.min(32, config.fontSize + delta));
      onConfigChange({ fontSize: newSize });
    },
    [config.fontSize, onConfigChange]
  );

  const handleFontFamilyChange = useCallback(
    (event: React.ChangeEvent<HTMLSelectElement>) => {
      onConfigChange({ fontFamily: event.target.value });
    },
    [onConfigChange]
  );

  const handleLineHeightChange = useCallback(
    (delta: number) => {
      const newLineHeight = Math.max(1, Math.min(2.5, config.lineHeight + delta));
      onConfigChange({ lineHeight: newLineHeight });
    },
    [config.lineHeight, onConfigChange]
  );

  return (
    <div className={`${styles.fontControls} ${className}`}>
      <div className={styles.fontSizeControls}>
        <button
          onClick={() => handleFontSizeChange(-1)}
          className={styles.fontSizeButton}
          title="Decrease Font Size (Ctrl+-)"
        >
          A-
        </button>
        <span className={styles.fontSizeDisplay}>{config.fontSize}px</span>
        <button
          onClick={() => handleFontSizeChange(1)}
          className={styles.fontSizeButton}
          title="Increase Font Size (Ctrl++)"
        >
          A+
        </button>
      </div>

      <div className={styles.fontFamilyControls}>
        <select
          value={config.fontFamily}
          onChange={handleFontFamilyChange}
          className={styles.fontFamilySelect}
        >
          {fontOptions.map(option => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className={styles.lineHeightControls}>
        <button
          onClick={() => handleLineHeightChange(-0.1)}
          className={styles.lineHeightButton}
          title="Decrease Line Height"
        >
          ↕-
        </button>
        <span className={styles.lineHeightDisplay}>{config.lineHeight.toFixed(1)}</span>
        <button
          onClick={() => handleLineHeightChange(0.1)}
          className={styles.lineHeightButton}
          title="Increase Line Height"
        >
          ↕+
        </button>
      </div>
    </div>
  );
};

// Keyboard shortcuts hook
export const useFontControlsKeyboardShortcuts = (
  config: FocusModeConfig,
  onConfigChange: (config: Partial<FocusModeConfig>) => void
) => {
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey) {
        switch (e.key) {
          case '+':
          case '=':
            e.preventDefault();
            onConfigChange({
              fontSize: Math.min(32, config.fontSize + 1),
            });
            break;
          case '-':
            e.preventDefault();
            onConfigChange({
              fontSize: Math.max(8, config.fontSize - 1),
            });
            break;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [config.fontSize, onConfigChange]);
};

export default FontControls;
