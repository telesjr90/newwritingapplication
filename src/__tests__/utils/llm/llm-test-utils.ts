import type { LLMOptions, LLMResponse } from '../../../types/llm';

/**
 * Type definition for test prompt dictionary
 */
type TestPrompts = {
  simple: string;
  complex: string;
  error: string;
};

/**
 * Creates a mock LLM response for testing purposes
 * @param text - The response text to include
 * @param model - The model name (defaults to 'test-model')
 * @returns A properly formatted LLMResponse object
 */
export const createTestLLMResponse = (
  text: string,
  model: string = 'test-model'
): LLMResponse => ({
  text,
  metadata: {
    model,
    tokens: text.split(' ').length * 2, // Rough token estimation
    latency: 100,
  },
});

/**
 * Standard test prompts used across LLM tests
 */
export const TEST_PROMPTS: TestPrompts = {
  simple: 'This is a test prompt',
  complex:
    'A more complex prompt with multiple sentences. Testing various scenarios.',
  error: 'TRIGGER_ERROR', // Special prompt to test error handling
};

/**
 * Predefined LLM configuration options for different testing scenarios
 */
export const TEST_OPTIONS: Record<string, LLMOptions> = {
  default: {
    temperature: 0.7,
    maxTokens: 100,
  },
  creative: {
    temperature: 1.0,
    maxTokens: 200,
  },
  precise: {
    temperature: 0.1,
    maxTokens: 50,
  },
};

/**
 * Collects all chunks from a streaming LLM response
 * @param stream - The async generator providing response chunks
 * @returns Promise resolving to the complete response string
 */
export async function collectStreamResponse(
  stream: AsyncGenerator<string>
): Promise<string> {
  let result = '';
  for await (const chunk of stream) {
    result += chunk;
  }
  return result;
}

/**
 * Validates that an LLM response contains all required properties
 * @param response - The LLM response to validate
 */
export function validateLLMResponse(response: LLMResponse): void {
  expect(response).toHaveProperty('text');
  expect(response.metadata).toBeDefined();
  expect(response.metadata).toHaveProperty('model');
  expect(response.metadata).toHaveProperty('tokens');
  expect(response.metadata).toHaveProperty('latency');
}

/**
 * Custom Jest matcher for LLM responses
 */
declare global {
  namespace jest {
    interface Matchers<R> {
      toBeValidLLMResponse(): R;
    }
  }
}

expect.extend({
  toBeValidLLMResponse(received: unknown): jest.CustomMatcherResult {
    const response = received as LLMResponse;
    const hasText = typeof response?.text === 'string';
    const hasMetadata = Boolean(
      response?.metadata &&
        typeof response.metadata.model === 'string' &&
        typeof response.metadata.tokens === 'number' &&
        typeof response.metadata.latency === 'number'
    );

    return {
      pass: Boolean(hasText && hasMetadata),
      message: () =>
        hasText && hasMetadata
          ? `expected ${JSON.stringify(
              received
            )} not to be a valid LLM response`
          : `expected ${JSON.stringify(received)} to be a valid LLM response`,
    };
  },
});
