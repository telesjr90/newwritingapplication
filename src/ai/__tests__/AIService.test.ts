import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  mockMetaLlamaService,
  mockOllamaService,
  mockQwenDeepseekService,
} from '../../../__mocks__/services/llm';
import type { LLMService } from '../../types/llm';
import { createTestLLMResponse } from '../../__tests__/utils';
import { AIService } from '../AIService';

// Type assertion for mocked functions
const mockAnalyze =
  mockMetaLlamaService.analyze as unknown as jest.MockedFunction<
    LLMService['analyze']
  >;
const mockQwenAnalyze =
  mockQwenDeepseekService.analyze as unknown as jest.MockedFunction<
    LLMService['analyze']
  >;
const mockOllamaAnalyze =
  mockOllamaService.analyze as unknown as jest.MockedFunction<
    LLMService['analyze']
  >;

describe('AIService', () => {
  let aiService: AIService;

  beforeEach(() => {
    aiService = new AIService(
      mockOllamaService,
      mockMetaLlamaService,
      mockQwenDeepseekService
    );
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('analyzeText', () => {
    it('should analyze text using Meta Llama service', async () => {
      const mockResponse = createTestLLMResponse(
        JSON.stringify({
          sentiment: 0.8,
          complexity: 0.6,
          topics: ['love', 'friendship'],
        })
      );

      mockAnalyze.mockResolvedValueOnce(mockResponse);

      const result = await aiService.analyzeText('Sample text');

      expect(mockAnalyze).toHaveBeenCalledWith(
        'Sample text',
        expect.any(Object)
      );
      expect(result).toEqual({
        sentiment: 0.8,
        complexity: 0.6,
        topics: ['love', 'friendship'],
      });
    });

    it('should handle errors in text analysis', async () => {
      mockAnalyze.mockRejectedValueOnce(new Error('Analysis failed'));

      await expect(aiService.analyzeText('Sample text')).rejects.toThrow(
        'Analysis failed'
      );
    });
  });

  describe('getSuggestions', () => {
    it('should get suggestions using Qwen service', async () => {
      const mockResponse = createTestLLMResponse(
        'Suggestion 1\nSuggestion 2\nSuggestion 3'
      );

      mockQwenAnalyze.mockResolvedValueOnce(mockResponse);

      const result = await aiService.getSuggestions('Sample context');

      expect(mockQwenAnalyze).toHaveBeenCalledWith(
        'Sample context',
        expect.any(Object)
      );
      expect(result).toEqual(['Suggestion 1', 'Suggestion 2', 'Suggestion 3']);
    });

    it('should handle errors in suggestion generation', async () => {
      mockQwenAnalyze.mockRejectedValueOnce(new Error('Suggestion failed'));

      await expect(aiService.getSuggestions('Sample context')).rejects.toThrow(
        'Suggestion failed'
      );
    });
  });

  describe('analyzeStructure', () => {
    it('should analyze structure using Ollama service', async () => {
      const mockResponse = createTestLLMResponse(
        JSON.stringify({
          sections: [
            {
              title: 'Introduction',
              content: 'Sample content',
              level: 1,
            },
          ],
          flow: ['intro', 'body', 'conclusion'],
        })
      );

      mockOllamaAnalyze.mockResolvedValueOnce(mockResponse);

      const result = await aiService.analyzeStructure('Sample document');

      expect(mockOllamaAnalyze).toHaveBeenCalledWith(
        'Sample document',
        expect.any(Object)
      );
      expect(result).toEqual({
        sections: [
          {
            title: 'Introduction',
            content: 'Sample content',
            level: 1,
          },
        ],
        flow: ['intro', 'body', 'conclusion'],
      });
    });

    it('should handle errors in structure analysis', async () => {
      mockOllamaAnalyze.mockRejectedValueOnce(
        new Error('Structure analysis failed')
      );

      await expect(
        aiService.analyzeStructure('Sample document')
      ).rejects.toThrow('Structure analysis failed');
    });
  });
});
