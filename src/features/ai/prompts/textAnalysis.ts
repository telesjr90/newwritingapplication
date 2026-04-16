import { SHARED_CONTEXT } from '@/features/ai/prompts/index';
import { PromptLibrary } from '@/features/ai/prompts/types';

export const textAnalysisPrompts: PromptLibrary = {
  styleAnalysis: {
    systemPrompt: `${SHARED_CONTEXT}
Focus on analyzing writing style, including:
- Vocabulary usage and complexity
- Sentence structure and variety
- Tone and voice
- Literary devices and techniques
- Readability and flow`,
    userPrompt: `Analyze the writing style of the following text. Consider vocabulary, sentence structure, tone, and literary devices.

Text: {text}

Previous analysis context (if any):
{context}

Provide a detailed analysis with specific examples from the text.`,
    validation: {
      requiredFields: ['vocabulary', 'structure', 'tone', 'devices'],
      format: /vocabulary:.*structure:.*tone:.*devices:.*/is,
    },
    config: {
      model: 'qwen-deepseek-v3',
      temperature: 0.3,
      maxTokens: 1000,
    },
  },

  readabilityAnalysis: {
    systemPrompt: `${SHARED_CONTEXT}
Focus on analyzing text readability:
- Reading level and complexity
- Sentence and paragraph length
- Word choice and clarity
- Flow and coherence
- Accessibility for target audience`,
    userPrompt: `Analyze the readability of the following text. Consider reading level, complexity, clarity, and flow.

Text: {text}

Target audience (if specified):
{targetAudience}

Provide a detailed analysis with specific recommendations for improvement.`,
    validation: {
      requiredFields: [
        'readingLevel',
        'complexity',
        'clarity',
        'recommendations',
      ],
      format: /readingLevel:.*complexity:.*clarity:.*recommendations:.*/is,
    },
    config: {
      model: 'ollama',
      temperature: 0.2,
      maxTokens: 800,
    },
  },

  toneAnalysis: {
    systemPrompt: `${SHARED_CONTEXT}
Focus on analyzing the tone and emotional resonance:
- Overall tone and mood
- Emotional progression
- Consistency and shifts
- Impact on reader
- Appropriateness for genre`,
    userPrompt: `Analyze the tone and emotional resonance of the following text.

Text: {text}

Genre context (if specified):
{genre}

Provide a detailed analysis of the tone, including its progression and effectiveness.`,
    validation: {
      requiredFields: [
        'overallTone',
        'progression',
        'effectiveness',
        'recommendations',
      ],
      format:
        /overallTone:.*progression:.*effectiveness:.*recommendations:.*/is,
    },
    config: {
      model: 'meta-llama-3-70b',
      temperature: 0.4,
      maxTokens: 1200,
    },
  },
};
