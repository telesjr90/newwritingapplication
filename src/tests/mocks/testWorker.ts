import { parentPort } from 'worker_threads';

interface TestTask {
  id: string;
  type: string;
  data: {
    value?: any;
    duration?: number;
    shouldFail?: boolean;
    shouldCrash?: boolean;
    memoryIntensive?: boolean;
    communicationError?: boolean;
  };
  priority: number;
  timeout?: number;
}

if (parentPort) {
  parentPort.on('message', async (task: TestTask) => {
    try {
      // Simulate task processing
      if (task.data.duration) {
        await new Promise(resolve => setTimeout(resolve, task.data.duration));
      }

      // Handle test scenarios
      if (task.data.shouldFail) {
        throw new Error('Task failed');
      }

      if (task.data.shouldCrash) {
        process.exit(1);
      }

      if (task.data.memoryIntensive) {
        // Simulate memory-intensive operation
        const array = new Array(1000000).fill('x');
        await new Promise(resolve => setTimeout(resolve, 100));
        array.length = 0;
      }

      if (task.data.communicationError) {
        parentPort.removeAllListeners();
        throw new Error('Communication error');
      }

      // Send successful result
      parentPort.postMessage({
        taskId: task.id,
        result: {
          value: task.data.value,
          processingTime: task.data.duration || 0,
        },
      });
    } catch (error) {
      // Send error result
      parentPort.postMessage({
        taskId: task.id,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  });

  // Handle worker health checks
  parentPort.on('message', (message: { type: string }) => {
    if (message.type === 'health_check') {
      parentPort.postMessage({
        type: 'health_response',
        status: 'healthy',
        timestamp: Date.now(),
      });
    }
  });

  // Report ready state
  parentPort.postMessage({
    type: 'ready',
    timestamp: Date.now(),
  });
}
