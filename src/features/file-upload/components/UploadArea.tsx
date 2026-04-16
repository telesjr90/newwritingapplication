import React from 'react';
import { useDragAndDrop } from '@/features/file-upload/hooks/useDragAndDrop';
import { useFileValidation } from '@/features/file-upload/hooks/useFileValidation';
import { ValidationConfig } from '@/features/file-upload/types';

interface UploadAreaProps {
  onFilesAccepted: (files: File[]) => void;
  validationConfig: ValidationConfig;
  className?: string;
  children?: React.ReactNode;
}

export const UploadArea: React.FC<UploadAreaProps> = ({
  onFilesAccepted,
  validationConfig,
  className,
  children,
}) => {
  const { validateFiles, error } = useFileValidation(validationConfig);

  const handleDrop = (files: File[]) => {
    const validation = validateFiles(files);
    if (validation.isValid) {
      onFilesAccepted(files);
    }
  };

  const { isDragging, dragProps } = useDragAndDrop(handleDrop);

  return (
    <div className="w-full">
      <div
        {...dragProps}
        className={`
          border-2 border-dashed rounded-lg p-6 text-center
          ${isDragging ? 'border-primary bg-primary/10' : 'border-gray-300'}
          ${className || ''}
        `}
      >
        {children || (
          <div>
            <p className="text-gray-600">
              Drag and drop files here, or click to select files
            </p>
          </div>
        )}
      </div>
      {error && (
        <p className="text-red-500 mt-2 text-sm">{error}</p>
      )}
    </div>
  );
};
