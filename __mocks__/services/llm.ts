import { vi } from 'vitest';
import type {
  LLMResponse,
  MetaLlamaService,
  OllamaService,
  QwenDeepseekService,
} from '../../src/types/llm';

const createMockResponse = (model: string): LLMResponse => ({
  text: `Mock response from ${model}`,
  metadata: {
    model,
    tokens: 50,
    latency: 100,
  },
});

async function* createMockStream(model: string) {
  const words = `Mock streaming response from ${model}`.split(' ');
  for (const word of words) {
    yield word + ' ';
    await new Promise(resolve => setTimeout(resolve, 50));
  }
}

export const mockOllamaService: OllamaService = {
  model: 'ollama-model',
  provider: 'ollama',
  generate: vi
    .fn()
    .mockImplementation(async prompt => createMockResponse('ollama-model')),
  streamGenerate: vi
    .fn()
    .mockImplementation(() => createMockStream('ollama-model')),
};

export const mockMetaLlamaService: MetaLlamaService = {
  model: 'llama-3-70b',
  provider: 'meta',
  generate: vi
    .fn()
    .mockImplementation(async prompt => createMockResponse('llama-3-70b')),
  streamGenerate: vi
    .fn()
    .mockImplementation(() => createMockStream('llama-3-70b')),
};

export const mockQwenDeepseekService: QwenDeepseekService = {
  model: 'qwen-deepseek-v3',
  provider: 'qwen',
  generate: vi
    .fn()
    .mockImplementation(async prompt => createMockResponse('qwen-deepseek-v3')),
  streamGenerate: vi
    .fn()
    .mockImplementation(() => createMockStream('qwen-deepseek-v3')),
};
