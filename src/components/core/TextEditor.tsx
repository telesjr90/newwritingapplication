import { Editor } from '@monaco-editor/react';
import clsx from 'clsx';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useTheme } from '@/components/core/hooks/useTheme';
import { EditorConfig } from '@/components/core/types/editor';
import { ProgressBar } from '@/components/core/common/ProgressBar';
import styles from 'TextEditor.module.scss';
import { Toolbar } from '@/components/core/Toolbar';

export interface TextEditorProps {
  content: string;
  onChange: (content: string) => void;
  onAnalyze?: () => void;
  wordCount?: number;
  readingTime?: number;
  isAnalyzing?: boolean;
  className?: string;
  config?: Partial<EditorConfig>;
}

const defaultConfig: EditorConfig = {
  theme: 'light',
  fontSize: 16,
  lineNumbers: true,
  wordWrap: 'on',
  formatOnType: true,
  suggestOnTriggerCharacters: true,
  minimap: {
    enabled: false
  }
};

export const TextEditor: React.FC<TextEditorProps> = ({
  content,
  onChange,
  onAnalyze,
  wordCount = 0,
  readingTime = 0,
  isAnalyzing = false,
  className,
  config = {}
}) => {
  const editorRef = useRef<any>(null);
  const { theme } = useTheme();
  const [isFocusMode, setIsFocusMode] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [lastSaved, setLastSaved] = useState(new Date());

  const mergedConfig = {
    ...defaultConfig,
    ...config,
    theme: theme === 'dark' ? 'vs-dark' : 'vs-light'
  };

  const handleEditorDidMount = (editor: any) => {
    editorRef.current = editor;
    editor.focus();
  };

  const handleEditorChange = useCallback(
    (value: string | undefined) => {
      if (value !== undefined) {
        onChange(value);
        setIsEditing(true);
        setLastSaved(new Date());
      }
    },
    [onChange]
  );

  const toggleFocusMode = useCallback(() => {
    setIsFocusMode(prev => !prev);
  }, []);

  useEffect(() => {
    let timeout: NodeJS.Timeout;
    if (isEditing) {
      timeout = setTimeout(() => {
        setIsEditing(false);
      }, 1000);
    }
    return () => clearTimeout(timeout);
  }, [isEditing]);

  const options = {
    fontSize: mergedConfig.fontSize,
    lineNumbers: mergedConfig.lineNumbers ? 'on' : 'off',
    wordWrap: mergedConfig.wordWrap,
    minimap: mergedConfig.minimap,
    formatOnType: mergedConfig.formatOnType,
    suggestOnTriggerCharacters: mergedConfig.suggestOnTriggerCharacters,
    scrollBeyondLastLine: false,
    lineHeight: 1.6,
    padding: { top: 16, bottom: 16 },
    fontFamily: "'SF Mono', Menlo, Monaco, 'Courier New', monospace",
    renderWhitespace: 'none',
    scrollbar: {
      vertical: 'visible',
      horizontal: 'visible',
      verticalScrollbarSize: 12,
      horizontalScrollbarSize: 12
    }
  };

  return (
    <div
      className={clsx(
        styles.container,
        {
          [styles.focusMode]: isFocusMode
        },
        className
      )}
    >
      <Toolbar
        wordCount={wordCount}
        readingTime={readingTime}
        onAnalyze={onAnalyze}
        isAnalyzing={isAnalyzing}
        onFocusMode={toggleFocusMode}
        isFocusMode={isFocusMode}
      />

      <div className={styles.editorWrapper}>
        {isAnalyzing && (
          <div className={styles.overlay}>
            <ProgressBar progress={50} />
            <span>Analyzing content...</span>
          </div>
        )}

        <Editor
          height="100%"
          defaultLanguage="markdown"
          value={content}
          onChange={handleEditorChange}
          onMount={handleEditorDidMount}
          theme={mergedConfig.theme}
          options={options}
          className={styles.editor}
        />
      </div>

      <div className={styles.statusBar}>
        <div className={styles.stats}>
          <span>{wordCount} words</span>
          <span>{readingTime} min read</span>
        </div>
        <div className={styles.saveStatus}>
          {isEditing ? (
            <span>Saving...</span>
          ) : (
            <span>Last saved: {lastSaved.toLocaleTimeString()}</span>
          )}
        </div>
      </div>
    </div>
  );
};
