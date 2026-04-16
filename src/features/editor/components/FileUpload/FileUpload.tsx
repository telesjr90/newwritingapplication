import classNames from 'classnames';
import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import styles from './FileUpload.module.scss';

export interface FileUploadProps {
  onUpload: (files: File[]) => Promise<void>;
  multiple?: boolean;
  maxSize?: number;
  allowedTypes?: string[];
  className?: string;
  maxFiles?: number;
  onError?: (error: string) => void;
}

export const FileUpload: React.FC<FileUploadProps> = ({
  onUpload,
  multiple = false,
  maxSize = 5 * 1024 * 1024, // 5MB default
  allowedTypes = [],
  className,
  maxFiles = 10,
  onError,
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const handleError = useCallback(
    (message: string) => {
      onError?.(message);
    },
    [onError]
  );

  const validateFiles = useCallback(
    (files: File[]): boolean => {
      if (!multiple && files.length > 1) {
        handleError('Only one file can be uploaded at a time');
        return false;
      }

      if (files.length > maxFiles) {
        handleError(`Maximum ${maxFiles} files allowed`);
        return false;
      }

      // Check file size
      const hasInvalidSize = files.some(file => file.size > maxSize);
      if (hasInvalidSize) {
        handleError(`File size exceeds limit of ${Math.round(maxSize / 1024 / 1024)}MB`);
        return false;
      }

      // Check file type if allowedTypes is provided
      if (allowedTypes.length > 0) {
        const hasInvalidType = files.some(file => {
          const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
          return !allowedTypes.includes(fileExtension);
        });
        if (hasInvalidType) {
          handleError(`Allowed file types: ${allowedTypes.join(', ')}`);
          return false;
        }
      }

      return true;
    },
    [multiple, maxFiles, maxSize, allowedTypes, handleError]
  );

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      if (!validateFiles(acceptedFiles)) {
        return;
      }

      try {
        setIsUploading(true);
        setUploadProgress(0);

        // Simulate upload progress
        const progressInterval = setInterval(() => {
          setUploadProgress(prev => Math.min(prev + 10, 90));
        }, 100);

        await onUpload(acceptedFiles);

        clearInterval(progressInterval);
        setUploadProgress(100);

        // Reset after completion
        setTimeout(() => {
          setIsUploading(false);
          setUploadProgress(0);
        }, 500);
      } catch (err) {
        handleError('Upload failed');
        setIsUploading(false);
        setUploadProgress(0);
      }
    },
    [onUpload, validateFiles, handleError]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple,
    accept: allowedTypes.length
      ? allowedTypes.reduce(
          (acc, type) => ({
            ...acc,
            [type]: [],
          }),
          {}
        )
      : undefined,
    maxSize,
    maxFiles,
  });

  return (
    <div
      {...getRootProps()}
      className={classNames(
        styles.fileUpload,
        {
          [styles.dragActive]: isDragActive,
          [styles.uploading]: isUploading,
        },
        className
      )}
      data-testid="file-upload"
    >
      <input {...getInputProps()} data-testid="file-input" />

      <div className={styles.content}>
        {isUploading ? (
          <div className={styles.progressContainer}>
            <div className={styles.progressBar} style={{ width: `${uploadProgress}%` }} />
            <span>{uploadProgress}%</span>
          </div>
        ) : (
          <>
            <div className={styles.icon}>{isDragActive ? '📂' : '📁'}</div>
            <div className={styles.text}>
              {isDragActive ? (
                <p>Drop files here</p>
              ) : (
                <p>
                  Drag & drop files here, or click to select
                  {allowedTypes.length > 0 && (
                    <small>Allowed types: {allowedTypes.join(', ')}</small>
                  )}
                </p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default FileUpload;
