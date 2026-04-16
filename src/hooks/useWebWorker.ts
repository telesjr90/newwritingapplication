import { useEffect, useRef } from 'react';

interface WorkerMessage {
  type: string;
  payload: any;
}

interface WebWorkerHook {
  postMessage: (message: WorkerMessage) => Promise<any>;
  onMessage: (callback: (message: WorkerMessage) => void) => void;
  terminate: () => void;
}

export function useWebWorker(): WebWorkerHook {
  const workerRef = useRef<Worker | null>(null);
  const callbackRef = useRef<((message: WorkerMessage) => void) | null>(null);

  useEffect(() => {
    // Create worker
    workerRef.current = new Worker(new URL('./workers/analysis.worker.ts', import.meta.url));

    // Set up message handler
    workerRef.current.onmessage = (event: MessageEvent<WorkerMessage>) => {
      if (callbackRef.current) {
        callbackRef.current(event.data);
      }
    };

    return () => {
      workerRef.current?.terminate();
    };
  }, []);

  const postMessage = (message: WorkerMessage): Promise<any> => {
    return new Promise((resolve, reject) => {
      if (!workerRef.current) {
        reject(new Error('Worker not initialized'));
        return;
      }

      const messageHandler = (event: MessageEvent<WorkerMessage>) => {
        if (event.data.type === `${message.type}_response`) {
          workerRef.current?.removeEventListener('message', messageHandler);
          resolve(event.data.payload);
        }
      };

      workerRef.current.addEventListener('message', messageHandler);
      workerRef.current.postMessage(message);
    });
  };

  const onMessage = (callback: (message: WorkerMessage) => void) => {
    callbackRef.current = callback;
  };

  const terminate = () => {
    workerRef.current?.terminate();
    workerRef.current = null;
    callbackRef.current = null;
  };

  return {
    postMessage,
    onMessage,
    terminate,
  };
}
