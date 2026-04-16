import { Readable } from 'stream';
import { StreamingClient } from '../../ai/streamingClient';
import type { AIResponse } from '../../types/ai';

describe('StreamingClient', () => {
  let client: StreamingClient;
  let mockFetch: jest.Mock;
  const mockApiKey = 'test-api-key';
  const mockBaseUrl = 'https://api.example.com';

  beforeEach(() => {
    // Mock the global fetch function
    mockFetch = jest.fn();
    global.fetch = mockFetch;

    client = new StreamingClient(mockBaseUrl, mockApiKey);
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  it('should stream response successfully', async () => {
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

    const readable = new Readable({
      read() {
        this.push(JSON.stringify(mockResponse));
        this.push(null);
      },
    });

    mockFetch.mockResolvedValueOnce({
      ok: true,
      body: readable,
      statusText: 'OK',
    });

    const onDataSpy = jest.fn();
    const onCompleteSpy = jest.fn();
    const onErrorSpy = jest.fn();

    client.onData(onDataSpy);
    client.onComplete(onCompleteSpy);
    client.onError(onErrorSpy);

    await client.streamResponse('Test prompt');

    expect(mockFetch).toHaveBeenCalledWith(
      `${mockBaseUrl}/stream`,
      expect.objectContaining({
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${mockApiKey}`,
        },
        body: expect.any(String),
      })
    );

    expect(onDataSpy).toHaveBeenCalled();
    expect(onCompleteSpy).toHaveBeenCalledWith(mockResponse);
    expect(onErrorSpy).not.toHaveBeenCalled();
  });

  it('should handle API errors', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      statusText: 'Bad Request',
    });

    const onErrorSpy = jest.fn();
    client.onError(onErrorSpy);

    await client.streamResponse('Test prompt');

    expect(onErrorSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('API error'),
      })
    );
  });

  it('should handle missing response body', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      body: null,
      statusText: 'OK',
    });

    const onErrorSpy = jest.fn();
    client.onError(onErrorSpy);

    await client.streamResponse('Test prompt');

    expect(onErrorSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        message: 'No response body received',
      })
    );
  });

  it('should handle abort', async () => {
    const readable = new Readable({
      read() {
        setTimeout(() => {
          this.push('chunk');
          this.push(null);
        }, 100);
      },
    });

    mockFetch.mockResolvedValueOnce({
      ok: true,
      body: readable,
      statusText: 'OK',
    });

    const streamPromise = client.streamResponse('Test prompt');
    client.abort();

    await expect(streamPromise).rejects.toThrow('AbortError');
  });

  it('should handle parsing errors', async () => {
    const readable = new Readable({
      read() {
        this.push('invalid json');
        this.push(null);
      },
    });

    mockFetch.mockResolvedValueOnce({
      ok: true,
      body: readable,
      statusText: 'OK',
    });

    const onErrorSpy = jest.fn();
    client.onError(onErrorSpy);

    await client.streamResponse('Test prompt');

    expect(onErrorSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('JSON'),
      })
    );
  });
});
