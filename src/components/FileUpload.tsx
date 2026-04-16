import React, { useRef } from 'react';
import styles from 'FileUpload.module.scss';

/**
 * FileUpload Component
 *
 * A reusable file upload component that handles single or multiple file uploads
 * with validation for file size and type.
 *
 * @component
 * @example
 * ```tsx
 * <FileUpload
 *   onUpload={handleUpload}
 *   multiple={true}
 *   maxSize={1024 * 1024} // 1MB
 *   allowedTypes={['.txt', '.doc', '.docx']}
 *   label="Upload your documents"
 * />
 * ```
 */
interface FileUploadProps {
  /** Callback function called when valid files are selected */
  onUpload: (files: File[]) => Promise<void>;
  /** Allow multiple file selection */
  multiple?: boolean;
  /** Maximum allowed file size in bytes */
  maxSize?: number;
  /** List of allowed file extensions (e.g. ['.txt', '.doc']) */
  allowedTypes?: string[];
  /** Custom label for the upload button */
  label?: string;
  /** Additional CSS class names */
  className?: string;
}

export const FileUpload = ({
  onUpload,
  multiple = false,
  maxSize = 5 * 1024 * 1024, // 5MB default
  allowedTypes = [],
  label = 'Choose files',
  className = '',
}: FileUploadProps): React.ReactElement => {
  const [error, setError] = React.useState<string>('');
  const [isDragging, setIsDragging] = React.useState(false);
  const [isUploading, setIsUploading] = React.useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadAreaRef = useRef<HTMLDivElement>(null);

  const validateFiles = (files: File[]): boolean => {
    // Check file size
    const hasInvalidSize = files.some(file => file.size > maxSize);
    if (hasInvalidSize) {
      const maxSizeMB = Math.round(maxSize / (1024 * 1024));
      setError(`File size exceeds ${maxSizeMB}MB limit`);
      return false;
    }

    // Check file type if allowedTypes is provided
    if (allowedTypes.length > 0) {
      const hasInvalidType = files.some(file => {
        const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
        return !allowedTypes.includes(fileExtension);
      });
      if (hasInvalidType) {
        setError(`Invalid file type. Allowed types: ${allowedTypes.join(', ')}`);
        return false;
      }
    }

    return true;
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = event.target.files;
    if (!fileList) {return;}

    const files = Array.from(fileList) as File[];
    setError('');
    setIsUploading(true);

    if (!validateFiles(files)) {
      event.target.value = ''; // Reset input
      setIsUploading(false);
      return;
    }

    try {
      await onUpload(files);
      event.target.value = ''; // Reset input after successful upload
    } catch (err) {
      setError('Upload failed. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = Array.from(e.dataTransfer.files);
    if (!files.length) {return;}

    if (!multiple && files.length > 1) {
      setError('Only one file can be uploaded at a time');
      return;
    }

    setError('');
    setIsUploading(true);

    if (!validateFiles(files)) {
      setIsUploading(false);
      return;
    }

    try {
      await onUpload(files);
    } catch (err) {
      setError('Upload failed. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      fileInputRef.current?.click();
    }
  };

  return (
    <div
      className={`${styles.fileUpload} ${className} ${isDragging ? styles.dragging : ''}`}
      data-testid="file-upload"
      ref={uploadAreaRef}
      onDragEnter={handleDragEnter}
      onDragOver={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onKeyPress={handleKeyPress}
      tabIndex={0}
      role="button"
      aria-label={label}
      aria-describedby={error ? 'file-upload-error' : undefined}
    >
      <input
        ref={fileInputRef}
        type="file"
        onChange={handleFileChange}
        multiple={multiple}
        accept={allowedTypes.join(',')}
        data-testid="file-input"
        className={styles.fileInput}
        aria-label={label}
        tabIndex={-1}
      />
      <div className={styles.uploadContent}>
        <span className={styles.uploadIcon} aria-hidden="true">📁</span>
        <span className={styles.uploadText}>
          {isUploading ? 'Uploading...' : (
            <>
              {label}
              {allowedTypes.length > 0 && (
                <span className={styles.allowedTypes}>
                  Allowed types: {allowedTypes.join(', ')}
                </span>
              )}
            </>
          )}
        </span>
      </div>
      {error && (
        <div
          id="file-upload-error"
          className={styles.errorMessage}
          role="alert"
          aria-live="polite"
        >
          {error}
        </div>
      )}
    </div>
  );
};
