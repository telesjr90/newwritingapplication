import { useState } from 'react';
import { FileValidationResult, ValidationConfig } from '@/features/file-upload/types';

export const useFileValidation = (config: ValidationConfig) => {
  const [error, setError] = useState<string | undefined>();

  const validateFiles = (files: File[]): FileValidationResult => {
    if (config.maxFiles && files.length > config.maxFiles) {
      setError(`Maximum ${config.maxFiles} files allowed`);
      return { isValid: false, error: `Maximum ${config.maxFiles} files allowed` };
    }

    for (const file of files) {
      if (config.maxSize && file.size > config.maxSize) {
        setError(`File ${file.name} exceeds maximum size of ${config.maxSize} bytes`);
        return { isValid: false, error: `File ${file.name} exceeds maximum size` };
      }

      if (config.allowedTypes && !config.allowedTypes.includes(file.type)) {
        setError(`File type ${file.type} not allowed`);
        return { isValid: false, error: `File type ${file.type} not allowed` };
      }
    }

    setError(undefined);
    return { isValid: true };
  };

  return { validateFiles, error, setError };
};
