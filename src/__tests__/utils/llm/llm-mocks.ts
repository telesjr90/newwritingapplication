import { vi } from 'vitest';
import type { LLMCallback, LLMResponse, LLMService } from '../../../types/llm';

/**
 * Type definition for a mocked LLM function with Vitest mock properties
 */
export type MockedLLMFunction = {
  (text: string): Promise<LLMResponse>;
  mock: {
    calls: Array<[string]>;
    results: Array<{ type: 'return'; value: Promise<LLMResponse> }>;
  };
};

/**
 * Mock responses for different LLM models
 */
export const mockResponses: Record<string, LLMResponse> = {
  ollama: {
    text: 'Ollama response',
    tokens: 10,
    metadata: {
      model: 'ollama',
      confidence: 0.92,
      analysisTime: 120,
    },
  },
  'meta-llama-3-70b': {
    text: 'Meta Llama response',
    tokens: 15,
    metadata: {
      model: 'meta-llama-3-70b',
      confidence: 0.95,
      analysisTime: 150,
    },
  },
  'qwen-deepseek-v3': {
    text: 'Qwen Deepseek response',
    tokens: 12,
    metadata: {
      model: 'qwen-deepseek-v3',
      confidence: 0.89,
      analysisTime: 180,
    },
  },
};

/**
 * Mock implementation of the Ollama LLM service
 */
export const mockOllamaService: LLMService = {
  analyze: vi
    .fn()
    .mockResolvedValue(mockResponses['ollama']) as MockedLLMFunction,
  stream: vi.fn().mockImplementation((text: string, callback: LLMCallback) => {
    callback(mockResponses['ollama'].text);
    return Promise.resolve();
  }),
};

/**
 * Mock implementation of the Meta Llama LLM service
 */
export const mockMetaLlamaService: LLMService = {
  analyze: vi
    .fn()
    .mockResolvedValue(mockResponses['meta-llama-3-70b']) as MockedLLMFunction,
  stream: vi.fn().mockImplementation((text: string, callback: LLMCallback) => {
    callback(mockResponses['meta-llama-3-70b'].text);
    return Promise.resolve();
  }),
};

/**
 * Mock implementation of the Qwen Deepseek LLM service
 */
export const mockQwenDeepseekService: LLMService = {
  analyze: vi
    .fn()
    .mockResolvedValue(mockResponses['qwen-deepseek-v3']) as MockedLLMFunction,
  stream: vi.fn().mockImplementation((text: string, callback: LLMCallback) => {
    callback(mockResponses['qwen-deepseek-v3'].text);
    return Promise.resolve();
  }),
};

/**
 * Helper function to wait for all LLM responses to complete
 * @returns Promise that resolves when all LLM responses are complete
 */
export const waitForAllLLMResponses = async (): Promise<void> => {
  const services = [
    mockOllamaService,
    mockMetaLlamaService,
    mockQwenDeepseekService,
  ];
  await Promise.all(
    services
      .map(
        service => (service.analyze as MockedLLMFunction).mock.results[0]?.value
      )
      .filter(Boolean)
  );
};

/**
 * Reset all mocks between tests
 */
afterEach(() => {
  vi.clearAllMocks();
});
