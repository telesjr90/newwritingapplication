import { useCallback } from 'react';
import { FileChunkConfig } from '@/features/file-upload/types';

export const useFileChunking = (config: FileChunkConfig = {}) => {
  const {
    chunkSize = 1024 * 1024, // 1MB default chunk size
    onChunkComplete,
    onComplete,
    onError
  } = config;

  const chunkFile = useCallback(async (file: File) => {
    const totalChunks = Math.ceil(file.size / chunkSize);
    const chunks: Blob[] = [];

    try {
      for (let i = 0; i < totalChunks; i++) {
        const start = i * chunkSize;
        const end = Math.min(start + chunkSize, file.size);
        const chunk = file.slice(start, end);

        chunks.push(chunk);
        onChunkComplete?.(chunk, i);
      }

      onComplete?.();
      return chunks;
    } catch (error) {
      onError?.(error as Error);
      throw error;
    }
  }, [chunkSize, onChunkComplete, onComplete, onError]);

  return { chunkFile };
};
