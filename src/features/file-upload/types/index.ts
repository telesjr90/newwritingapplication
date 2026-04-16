export interface ValidationConfig {
  maxSize?: number;
  allowedTypes?: string[];
  maxFiles?: number;
}

export interface FileValidationResult {
  isValid: boolean;
  error?: string;
}

export interface DragAndDropState {
  isDragging: boolean;
  dragProps: {
    onDragEnter: (e: React.DragEvent) => void;
    onDragLeave: (e: React.DragEvent) => void;
    onDragOver: (e: React.DragEvent) => void;
    onDrop: (e: React.DragEvent) => void;
  };
}

export interface FileChunkConfig {
  chunkSize?: number;
  onChunkComplete?: (chunk: Blob, index: number) => void;
  onComplete?: () => void;
  onError?: (error: Error) => void;
}
