import { LLMConfig } from '@/features/ai/prompts/types/llm';

export interface PromptTemplate {
  systemPrompt: string;
  userPrompt: string;
  config?: LLMConfig;
  validation?: {
    requiredFields: string[];
    format?: RegExp;
  };
}

export interface AnalysisPrompt extends PromptTemplate {
  examples?: Array<{
    input: string;
    output: string;
  }>;
  contextFields?: string[];
}

export interface PromptVariables {
  text: string;
  context?: Record<string, any>;
  [key: string]: any;
}

export type PromptCategory =
  | 'text'
  | 'character'
  | 'theme'
  | 'structure'
  | 'style'
  | 'plot';

export interface PromptLibrary {
  [key: string]: AnalysisPrompt;
}
