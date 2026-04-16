import React, { useRef, useState } from 'react';
import styles from './TextInput.module.scss';

interface TextInputProps {
  onTextSubmit: (text: string) => void;
  isAnalyzing: boolean;
}

export const TextInput: React.FC<TextInputProps> = ({ onTextSubmit, isAnalyzing }) => {
  const [text, setText] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>): void => {
    setText(e.target.value);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const file = e.target.files?.[0];
    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.onload = (event: ProgressEvent<FileReader>): void => {
      const content = event.target?.result as string;
      setText(content);
    };
    reader.readAsText(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>): void => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event: ProgressEvent<FileReader>): void => {
        const content = event.target?.result as string;
        setText(content);
      };
      reader.readAsText(file);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>): void => {
    e.preventDefault();
  };

  const handleAnalyze = (): void => {
    if (text.trim()) {
      onTextSubmit(text);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.uploadArea} onDrop={handleDrop} onDragOver={handleDragOver}>
        <div className={styles.uploadHeader}>
          <h3>Upload or Paste Text</h3>
          <button className={styles.uploadButton} onClick={() => fileInputRef.current?.click()}>
            Upload File
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".txt,.doc,.docx,.rtf"
            onChange={handleFileUpload}
            style={{ display: 'none' }}
          />
        </div>
        <textarea
          className={styles.textArea}
          value={text}
          onChange={handleTextChange}
          placeholder="Paste your text here or drag and drop a file..."
        />
      </div>
      <div className={styles.actions}>
        <button
          className={styles.analyzeButton}
          onClick={handleAnalyze}
          disabled={!text.trim() || isAnalyzing}
        >
          {isAnalyzing ? 'Analyzing...' : 'Analyze Text'}
        </button>
      </div>
    </div>
  );
};

export default TextInput;
