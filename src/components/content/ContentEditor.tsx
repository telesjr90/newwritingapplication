import React, { useState } from 'react';
import { Editor } from '@/components/content/editor/Editor';
import styles from 'ContentEditor.module.scss';
import { FileUploader } from '@/components/content/FileUploader';

interface ContentEditorProps {
  initialContent?: string;
  onChange: (content: string) => void;
  onAnalyze?: () => void;
}

export const ContentEditor: React.FC<ContentEditorProps> = ({
  initialContent = '',
  onChange,
  onAnalyze,
}) => {
  const [content, setContent] = useState(initialContent);
  const [showUploader, setShowUploader] = useState(!initialContent);

  const handleContentChange = (newContent: string) => {
    setContent(newContent);
    onChange(newContent);
  };

  const handleFileUpload = (fileContent: string) => {
    handleContentChange(fileContent);
    setShowUploader(false);
  };

  const handleNewContent = () => {
    setShowUploader(true);
    handleContentChange('');
  };

  return (
    <div className={styles.container}>
      <div className={styles.toolbar}>
        <button
          onClick={handleNewContent}
          className={styles.toolbarButton}
          title="New Content"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="12" y1="18" x2="12" y2="12" />
            <line x1="9" y1="15" x2="15" y2="15" />
          </svg>
        </button>

        <button
          onClick={() => setShowUploader(true)}
          className={styles.toolbarButton}
          title="Upload File"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" y1="3" x2="12" y2="15" />
          </svg>
        </button>

        {onAnalyze && (
          <button
            onClick={onAnalyze}
            className={styles.toolbarButton}
            title="Analyze Content"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
              <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
            </svg>
          </button>
        )}
      </div>

      <div className={styles.content}>
        {showUploader ? (
          <div className={styles.uploaderContainer}>
            <FileUploader onFileUpload={handleFileUpload} />
            <button
              onClick={() => setShowUploader(false)}
              className={styles.cancelButton}
            >
              Cancel
            </button>
          </div>
        ) : (
          <Editor
            value={content}
            onChange={handleContentChange}
            className={styles.editor}
          />
        )}
      </div>
    </div>
  );
};
