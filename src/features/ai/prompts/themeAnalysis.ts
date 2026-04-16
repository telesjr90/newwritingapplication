import { SHARED_CONTEXT } from '@/features/ai/prompts/index';
import { PromptLibrary } from '@/features/ai/prompts/types';

export const themeAnalysisPrompts: PromptLibrary = {
  themeIdentification: {
    systemPrompt: `${SHARED_CONTEXT}
Focus on identifying and analyzing themes:
- Major and minor themes
- Thematic development
- Symbolism and motifs
- Thematic conflicts
- Universal significance`,
    userPrompt: `Identify and analyze the themes present in the following text.

Text: {text}

Genre context (if specified):
{genre}

Provide a detailed analysis of the major and minor themes, including their development and significance.`,
    validation: {
      requiredFields: [
        'majorThemes',
        'minorThemes',
        'development',
        'symbolism',
        'significance',
      ],
      format:
        /majorThemes:.*minorThemes:.*development:.*symbolism:.*significance:.*/is,
    },
    config: {
      model: 'meta-llama-3-70b',
      temperature: 0.4,
      maxTokens: 1500,
    },
  },

  symbolismAnalysis: {
    systemPrompt: `${SHARED_CONTEXT}
Focus on analyzing symbolism and motifs:
- Recurring symbols
- Symbolic meanings
- Pattern development
- Cultural context
- Thematic connections`,
    userPrompt: `Analyze the symbolism and motifs in the following text.

Text: {text}

Previous analysis context:
{previousAnalysis}

Provide a detailed analysis of the symbolic elements and their significance.`,
    validation: {
      requiredFields: [
        'symbols',
        'meanings',
        'patterns',
        'context',
        'connections',
      ],
      format: /symbols:.*meanings:.*patterns:.*context:.*connections:.*/is,
    },
    config: {
      model: 'qwen-deepseek-v3',
      temperature: 0.3,
      maxTokens: 1200,
    },
  },

  thematicProgression: {
    systemPrompt: `${SHARED_CONTEXT}
Focus on analyzing thematic progression:
- Theme introduction
- Development stages
- Turning points
- Resolution
- Overall arc`,
    userPrompt: `Analyze how the themes develop and progress throughout the text.

Text: {text}

Identified themes:
{themes}

Provide a detailed analysis of how each theme develops and evolves.`,
    validation: {
      requiredFields: [
        'introduction',
        'development',
        'turningPoints',
        'resolution',
        'arc',
      ],
      format:
        /introduction:.*development:.*turningPoints:.*resolution:.*arc:.*/is,
    },
    config: {
      model: 'ollama',
      temperature: 0.3,
      maxTokens: 1000,
    },
  },
};
