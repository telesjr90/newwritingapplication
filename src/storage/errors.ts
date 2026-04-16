import { StorageErrorCode } from './types';

export class StorageError extends Error {
  constructor(
    message: string,
    public readonly details: {
      code: StorageErrorCode;
      operation: 'read' | 'write' | 'delete' | 'cache';
      documentId?: string;
      segmentId?: string;
      retryable: boolean;
    }
  ) {
    super(message);
    this.name = 'StorageError';
    Object.setPrototypeOf(this, StorageError.prototype);
  }

  get code(): StorageErrorCode {
    return this.details.code;
  }

  get operation(): 'read' | 'write' | 'delete' | 'cache' {
    return this.details.operation;
  }

  get documentId(): string | undefined {
    return this.details.documentId;
  }

  get segmentId(): string | undefined {
    return this.details.segmentId;
  }

  get retryable(): boolean {
    return this.details.retryable;
  }
}
