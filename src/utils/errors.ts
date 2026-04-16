export class DramaticaError extends Error {
    constructor(
        message: string,
        public readonly code: string,
        public readonly context?: Record<string, unknown>
    ) {
        super(message);
        this.name = 'DramaticaError';
    }
}

export class ValidationError extends DramaticaError {
    constructor(message: string, context?: Record<string, unknown>) {
        super(message, 'VALIDATION_ERROR', context);
        this.name = 'ValidationError';
    }
}

export class FileProcessingError extends DramaticaError {
    constructor(message: string, context?: Record<string, unknown>) {
        super(message, 'FILE_PROCESSING_ERROR', context);
        this.name = 'FileProcessingError';
    }
}

export class AnalysisError extends DramaticaError {
    constructor(message: string, context?: Record<string, unknown>) {
        super(message, 'ANALYSIS_ERROR', context);
        this.name = 'AnalysisError';
    }
}

export class WorkerError extends DramaticaError {
    constructor(message: string, context?: Record<string, unknown>) {
        super(message, 'WORKER_ERROR', context);
        this.name = 'WorkerError';
    }
}

export function isErrorType<T extends Error>(
    error: Error,
    errorType: new (...args: any[]) => T
): error is T {
    return error instanceof errorType;
}

export function handleError(error: Error): never {
    if (error instanceof DramaticaError) {
        throw error;
    }

    throw new DramaticaError(
        error.message,
        'UNKNOWN_ERROR',
        { originalError: error }
    );
}
