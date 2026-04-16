type WorkerMessage = {
  type: 'analyze' | 'error' | 'complete';
  payload: any;
};

export interface WorkerConfig {
  chunkSize?: number;
  maxWorkers?: number;
}

class TextAnalysisWorker {
  private worker: Worker;
  private onMessage: (data: any) => void;
  private onError: (error: Error) => void;

  constructor(onMessage: (data: any) => void, onError: (error: Error) => void) {
    this.worker = new Worker(new URL('./textAnalysisWorker.ts', import.meta.url), {
      type: 'module'
    });
    this.onMessage = onMessage;
    this.onError = onError;

    this.worker.onmessage = (event: MessageEvent<WorkerMessage>) => {
      if (event.data.type === 'error') {
        this.onError(new Error(event.data.payload));
      } else {
        this.onMessage(event.data.payload);
      }
    };

    this.worker.onerror = (error) => {
      this.onError(error.error);
    };
  }

  analyze(text: string) {
    this.worker.postMessage({ type: 'analyze', payload: text });
  }

  terminate() {
    this.worker.terminate();
  }
}

export function createWorker(
  onMessage: (data: any) => void,
  onError: (error: Error) => void
): TextAnalysisWorker {
  return new TextAnalysisWorker(onMessage, onError);
} 