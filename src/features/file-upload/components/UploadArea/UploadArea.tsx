import React from 'react';
import { useDragAndDrop } from '@/features/file-upload/hooks/useDragAndDrop';

interface UploadAreaProps {
  onDrop: (files: File[]) => void;
  multiple?: boolean;
  children: React.ReactNode;
}

export const UploadArea: React.FC<UploadAreaProps> = ({
  onDrop,
  multiple = false,
  children,
}) => {
  const { isDragging, dragProps } = useDragAndDrop((files) => {
    if (!multiple && files.length > 1) {
      files = [files[0]];
    }
    onDrop(files);
  });

  return (
    <div
      className={`upload-area ${isDragging ? 'is-dragging' : ''}`}
      {...dragProps}
    >
      {children}
      <div className="upload-area__instructions">
        <p>Drag and drop files here or</p>
        <p>click to select files</p>
      </div>
    </div>
  );
};
