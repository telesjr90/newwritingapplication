import { RequestManager } from '../../ai/requestManager';
import { vi } from '../../tests/mocks/vitestMock';
import type { AIResponse } from '../../types/ai';

describe('RequestManager', () => {
  let requestManager: RequestManager;
  let mockApiClient: {
    streamResponse: jest.Mock;
    onComplete: jest.Mock;
    onError: jest.Mock;
  };
  let completeCallback: (response: AIResponse) => void;
  let errorCallback: (error: Error) => void;

  beforeEach(() => {
    mockApiClient = {
      streamResponse: jest.fn(),
      onComplete: jest.fn(cb => {
        completeCallback = cb;
      }),
      onError: jest.fn(cb => {
        errorCallback = cb;
      }),
    };
    requestManager = new RequestManager(mockApiClient);
  });

  const mockResponse: AIResponse = {
    id: 'test-id',
    created: Date.now(),
    model: 'test-model',
    choices: [
      {
        text: 'Test response',
        index: 0,
        logprobs: null,
        finish_reason: 'stop',
      },
    ],
    usage: {
      prompt_tokens: 10,
      completion_tokens: 20,
      total_tokens: 30,
    },
  };

  it('should process requests in priority order', async () => {
    const lowPriorityPromise = requestManager.enqueue('low priority', {}, 1);
    const highPriorityPromise = requestManager.enqueue('high priority', {}, 2);

    // Set up promise to track request completion
    const completionPromise = new Promise<void>(resolve => {
      // Simulate successful response for high priority request
      mockApiClient.streamResponse.mockImplementationOnce(async () => {
        completeCallback(mockResponse);
        await new Promise(r => setTimeout(r, 10));
        resolve();
      });

      // Simulate successful response for low priority request
      mockApiClient.streamResponse.mockImplementationOnce(async () => {
        completeCallback(mockResponse);
      });
    });

    const [highPriorityResult, lowPriorityResult] = await Promise.all([
      highPriorityPromise,
      lowPriorityPromise,
      completionPromise,
    ]);

    expect(highPriorityResult).toEqual(mockResponse);
    expect(lowPriorityResult).toEqual(mockResponse);

    // Verify order of processing
    expect(mockApiClient.streamResponse.mock.calls).toEqual([
      ['high priority', {}],
      ['low priority', {}],
    ]);
  }, 30000);

  it('should handle API errors', async () => {
    const error = new Error('API Error');
    const promise = requestManager.enqueue('test prompt');

    // Set up promise to track error handling
    const errorPromise = new Promise<void>(resolve => {
      mockApiClient.streamResponse.mockImplementationOnce(async () => {
        errorCallback(error);
        await new Promise(r => setTimeout(r, 10));
        resolve();
      });
    });

    await Promise.all([
      expect(promise).rejects.toThrow('API Error'),
      errorPromise,
    ]);
  }, 30000);

  it('should respect rate limits', async () => {
    const timer = vi.useFakeTimers();

    // Set up requests
    const requests = Array(60)
      .fill(null)
      .map((_, i) => requestManager.enqueue(`prompt ${i}`));

    // Set up promise to track request processing
    const processingPromise = new Promise<void>(resolve => {
      mockApiClient.streamResponse.mockImplementation(async () => {
        completeCallback(mockResponse);
        await new Promise(r => setTimeout(r, 10));
      });
    });

    // Fast-forward time to process requests
    await timer.advanceTimersByTimeAsync(60000); // 1 minute

    // Verify that requests were rate limited
    const stats = requestManager.getQueueStats();
    expect(stats.requestsInWindow).toBeLessThanOrEqual(50); // Max requests per minute

    timer.useRealTimers();
  }, 30000);

  it('should provide accurate queue stats', async () => {
    const promise1 = requestManager.enqueue('prompt 1');
    const promise2 = requestManager.enqueue('prompt 2');

    const stats = requestManager.getQueueStats();
    expect(stats).toEqual({
      queueLength: expect.any(Number),
      requestsInWindow: expect.any(Number),
      isProcessing: expect.any(Boolean),
    });

    // Set up promise to track request completion
    const completionPromise = new Promise<void>(resolve => {
      mockApiClient.streamResponse.mockImplementationOnce(async () => {
        completeCallback(mockResponse);
        await new Promise(r => setTimeout(r, 10));
        resolve();
      });
    });

    await Promise.all([promise1, promise2, completionPromise]);
  }, 30000);

  it('should handle concurrent requests', async () => {
    const promises = Array(5)
      .fill(null)
      .map((_, i) => requestManager.enqueue(`prompt ${i}`));

    // Set up promise to track request completion
    const completionPromise = new Promise<void>(resolve => {
      mockApiClient.streamResponse.mockImplementation(async () => {
        completeCallback(mockResponse);
        await new Promise(r => setTimeout(r, 10));
      });
      setTimeout(resolve, 100);
    });

    const results = await Promise.all([...promises, completionPromise]);
    expect(results.slice(0, -1)).toHaveLength(5);
    results.slice(0, -1).forEach(result => {
      expect(result).toEqual(mockResponse);
    });
  }, 30000);

  it('should maintain request order within same priority', async () => {
    const firstPromise = requestManager.enqueue('first', {}, 1);
    const secondPromise = requestManager.enqueue('second', {}, 1);

    // Set up promise to track request completion
    const completionPromise = new Promise<void>(resolve => {
      mockApiClient.streamResponse.mockImplementationOnce(async () => {
        completeCallback(mockResponse);
        await new Promise(r => setTimeout(r, 10));
      });
      mockApiClient.streamResponse.mockImplementationOnce(async () => {
        completeCallback(mockResponse);
        await new Promise(r => setTimeout(r, 10));
        resolve();
      });
    });

    await Promise.all([firstPromise, secondPromise, completionPromise]);

    expect(mockApiClient.streamResponse.mock.calls).toEqual([
      ['first', {}],
      ['second', {}],
    ]);
  }, 30000);
});
