import React from 'react';
import { useFileValidation } from '@/features/file-upload/hooks/useFileValidation';
import { ValidationConfig } from '@/features/file-upload/types';
import { FileInput } from '@/features/file-upload/components/FileInput/FileInput';
import { UploadArea } from '@/features/file-upload/components/UploadArea/UploadArea';

interface FileUploadProps {
  onUpload: (files: File[]) => void;
  maxSize?: number;
  allowedTypes?: string[];
  multiple?: boolean;
}

export const FileUpload: React.FC<FileUploadProps> = ({
  onUpload,
  maxSize = 5 * 1024 * 1024, // 5MB default
  allowedTypes = ['*/*'],
  multiple = false,
}) => {
  const validationConfig: ValidationConfig = {
    maxSize,
    allowedTypes,
  };

  const { validateFiles, error, setError } = useFileValidation(validationConfig);

  const handleUpload = (files: File[]) => {
    if (validateFiles(files)) {
      onUpload(files);
    }
  };

  return (
    <div>
      <UploadArea onDrop={handleUpload} multiple={multiple}>
        <FileInput
          onFileSelect={handleUpload}
          multiple={multiple}
          accept={allowedTypes.join(',')}
        />
      </UploadArea>
      {error && <div role="alert" className="error-message">{error}</div>}
    </div>
  );
};
