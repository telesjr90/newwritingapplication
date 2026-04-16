import { Worker } from 'worker_threads';
import type { WorkerTask } from '../../types/worker';
import { WorkerPoolManager } from '../../workers/poolManager';

jest.mock('worker_threads');

class MockWorker {
  private eventHandlers: Map<string, Set<Function>>;
  private workerId: number;

  constructor(workerId: number) {
    this.eventHandlers = new Map();
    this.workerId = workerId;
  }

  on(event: string, handler: Function) {
    if (!this.eventHandlers.has(event)) {
      this.eventHandlers.set(event, new Set());
    }
    this.eventHandlers.get(event)!.add(handler);
  }

  removeListener(event: string, handler: Function) {
    const handlers = this.eventHandlers.get(event);
    if (handlers) {
      handlers.delete(handler);
    }
  }

  emit(event: string, ...args: any[]) {
    const handlers = this.eventHandlers.get(event);
    if (handlers) {
      handlers.forEach(handler => handler(...args));
    }
  }

  postMessage = jest.fn();
  terminate = jest.fn().mockResolvedValue(undefined);
}

describe('WorkerPoolManager', () => {
  let manager: WorkerPoolManager;
  let mockWorker: MockWorker;
  let mockWorkers: MockWorker[];
  let workerIdCounter: number;

  beforeEach(() => {
    jest.clearAllMocks();
    mockWorkers = [];
    workerIdCounter = 0;
    (Worker as jest.Mock).mockImplementation(() => {
      const worker = new MockWorker(++workerIdCounter);
      mockWorkers.push(worker);
      return worker;
    });
    manager = new WorkerPoolManager(2, 4);
    mockWorker = mockWorkers[0];
  });

  afterEach(async () => {
    await manager.shutdown();
  });

  it('should initialize with minimum number of workers', async () => {
    await new Promise(resolve => setTimeout(resolve, 100)); // Wait for initialization
    expect(Worker).toHaveBeenCalledTimes(2);
    expect(manager.getHealth().size).toBe(2);
  });

  it('should execute tasks using available workers', async () => {
    const task: WorkerTask = {
      id: 'test-task',
      type: 'test',
      data: { test: 'data' },
      priority: 1,
    };

    const resultPromise = manager.executeTask(task);
    mockWorker.emit('message', { taskId: task.id, result: 'success' });
    const result = await resultPromise;

    expect(result).toBe('success');
    expect(mockWorker.postMessage).toHaveBeenCalledWith(task);
  });

  it('should handle worker errors', async () => {
    const error = new Error('Worker error');
    mockWorker.emit('error', error);
    await new Promise(resolve => setTimeout(resolve, 100));

    const health = manager.getHealth();
    const workerHealth = Array.from(health.values())[0];
    expect(workerHealth.errorCount).toBeGreaterThan(0);
  });

  it('should scale workers based on load', async () => {
    const tasks = Array(6)
      .fill(null)
      .map((_, i) => ({
        id: `task-${i}`,
        type: 'test',
        data: { test: 'data' },
        priority: 1,
      }));

    // Submit tasks and wait for worker creation
    const executionPromises = tasks.map(async (task, index) => {
      const promise = manager.executeTask(task);
      await new Promise(resolve => setTimeout(resolve, 100)); // Wait for worker creation
      mockWorkers[index % 4].emit('message', {
        taskId: task.id,
        result: 'success',
      });
      return promise;
    });

    await Promise.all(executionPromises);
    await new Promise(resolve => setTimeout(resolve, 100)); // Wait for final worker creation
    expect(Worker).toHaveBeenCalledTimes(4); // Max workers
  });

  it('should track worker metrics', async () => {
    const task: WorkerTask = {
      id: 'test-task',
      type: 'test',
      data: { test: 'data' },
      priority: 1,
    };

    const promise = manager.executeTask(task);
    mockWorker.emit('message', {
      type: 'task-complete',
      taskId: task.id,
      result: 'success',
      startTime: Date.now() - 100,
    });
    await promise;

    await new Promise(resolve => setTimeout(resolve, 100));
    const metrics = manager.getMetrics();
    const workerMetrics = Array.from(metrics.values())[0];

    expect(workerMetrics.taskCount).toBeGreaterThan(0);
    expect(workerMetrics.successCount).toBeGreaterThan(0);
  });

  it('should handle task timeouts', async () => {
    const task: WorkerTask = {
      id: 'timeout-task',
      type: 'test',
      data: { test: 'data' },
      priority: 1,
      timeout: 100,
    };

    await expect(manager.executeTask(task)).rejects.toThrow('Task timeout');
  });

  it('should maintain minimum number of workers', async () => {
    await new Promise(resolve => setTimeout(resolve, 100));
    expect(manager.getHealth().size).toBeGreaterThanOrEqual(2);
  });

  it('should handle health checks', async () => {
    await new Promise(resolve => setTimeout(resolve, 100));
    const health = manager.getHealth();
    expect(health.size).toBeGreaterThan(0);

    for (const workerHealth of health.values()) {
      expect(workerHealth.status).toBeDefined();
      expect(workerHealth.lastHeartbeat).toBeDefined();
    }
  });

  it('should prioritize tasks based on priority', async () => {
    // Create tasks with different priorities
    const tasks = [
      { id: 'low', type: 'test', data: {}, priority: 1 },
      { id: 'high', type: 'test', data: {}, priority: 2 },
    ];

    // Make all workers busy with dummy tasks
    const dummyTasks = Array(2)
      .fill(null)
      .map((_, i) => ({
        id: `dummy-${i}`,
        type: 'test',
        data: {},
        priority: 1,
      }));

    // Submit dummy tasks
    const dummyPromises = dummyTasks.map(task => manager.executeTask(task));

    // Wait for dummy tasks to be assigned
    await new Promise(resolve => setTimeout(resolve, 50));

    // Submit actual test tasks
    const lowPriorityPromise = manager.executeTask(tasks[0]);
    await new Promise(resolve => setTimeout(resolve, 50));
    const highPriorityPromise = manager.executeTask(tasks[1]);

    // Wait for queue processing
    await new Promise(resolve => setTimeout(resolve, 50));

    // Complete dummy tasks to free up workers
    mockWorkers.forEach((worker, i) => {
      worker.emit('message', { taskId: `dummy-${i}`, result: 'success' });
    });

    // Wait for queue processing
    await new Promise(resolve => setTimeout(resolve, 50));

    // Get all postMessage calls from all workers after dummy tasks
    const allCalls = mockWorkers.flatMap(w => w.postMessage.mock.calls);
    const taskCalls = allCalls
      .slice(-2)
      .filter(call => call[0].id === 'high' || call[0].id === 'low');

    // Complete the tasks in order
    mockWorkers[0].emit('message', {
      taskId: taskCalls[0][0].id,
      result: 'success',
    });
    await new Promise(resolve => setTimeout(resolve, 50));
    mockWorkers[1].emit('message', {
      taskId: taskCalls[1][0].id,
      result: 'success',
    });

    await Promise.all([
      ...dummyPromises,
      lowPriorityPromise,
      highPriorityPromise,
    ]);

    // High priority task should be processed before low priority task
    expect(taskCalls[0][0].id).toBe('high');
    expect(taskCalls[1][0].id).toBe('low');
  }, 10000); // Increase timeout for this test

  it('should clean up resources on shutdown', async () => {
    await manager.shutdown();
    expect(mockWorker.terminate).toHaveBeenCalled();
    expect(manager.getHealth().size).toBe(0);
  });
});
