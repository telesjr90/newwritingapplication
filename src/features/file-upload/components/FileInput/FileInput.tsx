import React, { useRef } from 'react';

interface FileInputProps {
  onFileSelect: (files: File[]) => void;
  multiple?: boolean;
  accept?: string;
}

export const FileInput: React.FC<FileInputProps> = ({
  onFileSelect,
  multiple = false,
  accept = '*/*',
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (files.length > 0) {
      onFileSelect(files);
      // Reset input value to allow selecting the same file again
      if (inputRef.current) {
        inputRef.current.value = '';
      }
    }
  };

  return (
    <input
      ref={inputRef}
      type="file"
      className="file-input"
      onChange={handleChange}
      multiple={multiple}
      accept={accept}
    />
  );
};
