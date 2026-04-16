/**
 * Base response type for all LLM services
 */
export interface LLMMetadata {
  model: string;
  confidence: number;
  analysisTime: number;
}

export interface LLMResponse {
  text: string;
  metadata: LLMMetadata;
}

export interface LLMCallback {
  (text: string): void;
}

export interface LLMService {
  analyze: (text: string) => Promise<LLMResponse>;
  stream: (text: string, callback: LLMCallback) => Promise<void>;
}

/**
 * Ollama-specific service interface
 */
export interface OllamaService extends LLMService {
  model: string;
  readonly provider: 'ollama';
}

/**
 * Meta Llama 3 70B specific service interface
 */
export interface MetaLlamaService extends LLMService {
  readonly model: 'llama-3-70b';
  readonly provider: 'meta';
}

/**
 * Qwen Deepseek V3 specific service interface
 */
export interface QwenDeepseekService extends LLMService {
  readonly model: 'qwen-deepseek-v3';
  readonly provider: 'qwen';
}

/**
 * LLM model types
 */
export type LLMModelType = 'ollama' | 'meta-llama-3-70b' | 'qwen-deepseek-v3';

/**
 * LLM configuration
 */
export interface LLMConfig {
  model: LLMModelType;
  temperature?: number;
  maxTokens?: number;
  topP?: number;
}

/**
 * LLM error types
 */
export interface LLMError extends Error {
  code: string;
  model: LLMModelType;
  details?: Record<string, unknown>;
}
