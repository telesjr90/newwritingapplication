import React, { ChangeEvent, useRef } from 'react';
import { useFileValidation } from '@/features/file-upload/hooks/useFileValidation';
import { ValidationConfig } from '@/features/file-upload/types';

interface FileInputProps {
  onFilesSelected: (files: File[]) => void;
  validationConfig: ValidationConfig;
  accept?: string;
  multiple?: boolean;
  className?: string;
}

export const FileInput: React.FC<FileInputProps> = ({
  onFilesSelected,
  validationConfig,
  accept,
  multiple = false,
  className,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const { validateFiles, error } = useFileValidation(validationConfig);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const validation = validateFiles(files);

    if (validation.isValid) {
      onFilesSelected(files);
    }
  };

  return (
    <div className={className}>
      <input
        ref={inputRef}
        type="file"
        onChange={handleChange}
        accept={accept}
        multiple={multiple}
        className="hidden"
      />
      <button
        onClick={() => inputRef.current?.click()}
        type="button"
        className="px-4 py-2 bg-primary text-white rounded hover:bg-primary-dark"
      >
        Select Files
      </button>
      {error && (
        <p className="text-red-500 mt-2 text-sm">{error}</p>
      )}
    </div>
  );
};
