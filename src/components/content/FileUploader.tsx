import React, { useCallback, useState } from 'react';
import styles from 'FileUploader.module.scss';

interface FileUploaderProps {
  onFileUpload: (content: string) => void;
  acceptedFileTypes?: string[];
}

export const FileUploader: React.FC<FileUploaderProps> = ({
  onFileUpload,
  acceptedFileTypes = ['.txt', '.doc', '.docx', '.rtf', '.md'],
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const processFile = useCallback(
    async (file: File) => {
      try {
        setError(null);
        const fileExtension = `.${file.name.split('.').pop()?.toLowerCase()}`;

        if (!acceptedFileTypes.includes(fileExtension)) {
          throw new Error(
            `Invalid file type. Accepted types: ${acceptedFileTypes.join(', ')}`
          );
        }

        const content = await file.text();
        onFileUpload(content);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to read file');
      }
    },
    [acceptedFileTypes, onFileUpload]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);

      const files = Array.from(e.dataTransfer.files);
      if (files.length > 0) {
        processFile(files[0]);
      }
    },
    [processFile]
  );

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (files && files.length > 0) {
        processFile(files[0]);
      }
    },
    [processFile]
  );

  return (
    <div className={styles.container}>
      <div
        className={`${styles.dropzone} ${isDragging ? styles.dragging : ''}`}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        <input
          type="file"
          accept={acceptedFileTypes.join(',')}
          onChange={handleFileSelect}
          className={styles.fileInput}
          id="file-upload"
        />
        <label htmlFor="file-upload" className={styles.uploadLabel}>
          <div className={styles.uploadIcon}>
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
          </div>
          <div className={styles.uploadText}>
            <span className={styles.primary}>
              {isDragging
                ? 'Drop your file here'
                : 'Choose a file or drag it here'}
            </span>
            <span className={styles.secondary}>
              Supported formats: {acceptedFileTypes.join(', ')}
            </span>
          </div>
        </label>
      </div>
      {error && <div className={styles.error}>{error}</div>}
    </div>
  );
};
