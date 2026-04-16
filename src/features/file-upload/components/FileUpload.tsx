import React, { useState } from 'react';
import { useFileChunking } from '@/features/file-upload/hooks/useFileChunking';
import { FileChunkConfig, ValidationConfig } from '@/features/file-upload/types';
import { FileInput } from '@/features/file-upload/components/FileInput';
import { UploadArea } from '@/features/file-upload/components/UploadArea/UploadArea';

interface FileUploadProps {
  onUpload: (files: File[]) => void;
  onChunkComplete?: (chunk: Blob, index: number) => void;
  validationConfig?: ValidationConfig;
  chunkConfig?: FileChunkConfig;
  accept?: string;
  multiple?: boolean;
  className?: string;
}

export const FileUpload: React.FC<FileUploadProps> = ({
  onUpload,
  onChunkComplete,
  validationConfig = {
    maxSize: 50 * 1024 * 1024, // 50MB
    maxFiles: 10,
  },
  chunkConfig,
  accept,
  multiple = false,
  className,
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const { chunkFile } = useFileChunking({
    ...chunkConfig,
    onChunkComplete,
  });

  const handleFilesAccepted = async (files: File[]) => {
    setIsUploading(true);
    try {
      if (chunkConfig) {
        await Promise.all(files.map(file => chunkFile(file)));
      }
      onUpload(files);
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className={className}>
      <UploadArea
        onFilesAccepted={handleFilesAccepted}
        validationConfig={validationConfig}
      >
        <div className="space-y-4">
          <p className="text-gray-600">
            Drag and drop files here, or
          </p>
          <FileInput
            onFilesSelected={handleFilesAccepted}
            validationConfig={validationConfig}
            accept={accept}
            multiple={multiple}
          />
          {isUploading && (
            <p className="text-sm text-gray-500">
              Uploading files...
            </p>
          )}
        </div>
      </UploadArea>
    </div>
  );
};

