import React from 'react';
import styles from './Toolbar.module.scss';

interface EditorToolbarProps {
  onSave?: () => void;
  onFocusModeToggle?: () => void;
  isFocusMode?: boolean;
  onFileUploadClick?: () => void;
}

export const EditorToolbar: React.FC<EditorToolbarProps> = ({
  onSave,
  onFocusModeToggle,
  isFocusMode = false,
  onFileUploadClick,
}) => {
  return (
    <div className={styles.toolbar}>
      <div className={styles.leftGroup}>
        <button onClick={onSave} className={styles.toolbarButton} title="Save (Ctrl+S)">
          Save
        </button>
        <button
          onClick={onFocusModeToggle}
          className={`${styles.toolbarButton} ${isFocusMode ? styles.active : ''}`}
          title="Toggle Focus Mode (F11)"
        >
          Focus Mode
        </button>
      </div>

      <div className={styles.rightGroup}>
        <button
          onClick={onFileUploadClick}
          className={styles.toolbarButton}
          title="Upload File (Ctrl+O)"
        >
          Upload
        </button>
      </div>
    </div>
  );
};

export default EditorToolbar;
