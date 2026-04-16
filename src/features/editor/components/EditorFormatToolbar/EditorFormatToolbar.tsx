import React from 'react';
import { FormatAction } from '../../types';
import styles from './EditorFormatToolbar.module.scss';

interface EditorFormatToolbarProps {
  onFormat: (action: FormatAction) => void;
  fontSize: number;
  onFontSizeChange: (size: number) => void;
}

const FONT_SIZES = [12, 14, 16, 18, 20, 24];

export const EditorFormatToolbar: React.FC<EditorFormatToolbarProps> = ({
  onFormat,
  fontSize,
  onFontSizeChange,
}) => {
  return (
    <div className={styles.formatToolbar}>
      <div className={styles.toolGroup}>
        <select
          value={fontSize}
          onChange={e => onFontSizeChange(Number(e.target.value))}
          className={styles.fontSizeSelect}
        >
          {FONT_SIZES.map(size => (
            <option key={size} value={size}>
              {size}px
            </option>
          ))}
        </select>
      </div>

      <div className={styles.toolGroup}>
        <button
          onClick={() => onFormat('bold')}
          className={styles.formatButton}
          title="Bold (Ctrl+B)"
        >
          <span className="material-icons">format_bold</span>
        </button>
        <button
          onClick={() => onFormat('italic')}
          className={styles.formatButton}
          title="Italic (Ctrl+I)"
        >
          <span className="material-icons">format_italic</span>
        </button>
        <button
          onClick={() => onFormat('underline')}
          className={styles.formatButton}
          title="Underline (Ctrl+U)"
        >
          <span className="material-icons">format_underlined</span>
        </button>
        <button
          onClick={() => onFormat('strikethrough')}
          className={styles.formatButton}
          title="Strikethrough"
        >
          <span className="material-icons">strikethrough_s</span>
        </button>
      </div>

      <div className={styles.toolGroup}>
        <button
          onClick={() => onFormat('heading1')}
          className={styles.formatButton}
          title="Heading 1"
        >
          H1
        </button>
        <button
          onClick={() => onFormat('heading2')}
          className={styles.formatButton}
          title="Heading 2"
        >
          H2
        </button>
        <button
          onClick={() => onFormat('heading3')}
          className={styles.formatButton}
          title="Heading 3"
        >
          H3
        </button>
      </div>

      <div className={styles.toolGroup}>
        <button
          onClick={() => onFormat('bulletList')}
          className={styles.formatButton}
          title="Bullet List"
        >
          <span className="material-icons">format_list_bulleted</span>
        </button>
        <button
          onClick={() => onFormat('numberList')}
          className={styles.formatButton}
          title="Number List"
        >
          <span className="material-icons">format_list_numbered</span>
        </button>
        <button onClick={() => onFormat('quote')} className={styles.formatButton} title="Quote">
          <span className="material-icons">format_quote</span>
        </button>
      </div>
    </div>
  );
};

export default EditorFormatToolbar;
