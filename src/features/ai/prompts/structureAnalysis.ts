import { SHARED_CONTEXT } from '@/features/ai/prompts/index';
import { PromptLibrary } from '@/features/ai/prompts/types';

export const structureAnalysisPrompts: PromptLibrary = {
  plotStructure: {
    systemPrompt: `${SHARED_CONTEXT}
Focus on analyzing plot structure:
- Story arc components
- Plot points and transitions
- Pacing and rhythm
- Cause and effect relationships
- Narrative coherence`,
    userPrompt: `Analyze the plot structure of the following text.

Text: {text}

Genre expectations (if specified):
{genre}

Provide a detailed analysis of the plot structure and its effectiveness.`,
    validation: {
      requiredFields: ['arc', 'plotPoints', 'pacing', 'causality', 'coherence'],
      format: /arc:.*plotPoints:.*pacing:.*causality:.*coherence:.*/is,
    },
    config: {
      model: 'meta-llama-3-70b',
      temperature: 0.4,
      maxTokens: 1500,
    },
  },

  narrativeFlow: {
    systemPrompt: `${SHARED_CONTEXT}
Focus on analyzing narrative flow:
- Scene transitions
- Time management
- Perspective shifts
- Information reveal
- Tension and release`,
    userPrompt: `Analyze the narrative flow and pacing of the following text.

Text: {text}

Previous structural context:
{structureContext}

Provide a detailed analysis of how the narrative flows and maintains engagement.`,
    validation: {
      requiredFields: [
        'transitions',
        'pacing',
        'perspective',
        'information',
        'tension',
      ],
      format: /transitions:.*pacing:.*perspective:.*information:.*tension:.*/is,
    },
    config: {
      model: 'qwen-deepseek-v3',
      temperature: 0.3,
      maxTokens: 1200,
    },
  },

  dramaticStructure: {
    systemPrompt: `${SHARED_CONTEXT}
Focus on analyzing dramatic structure:
- Setup and exposition
- Rising action
- Climax
- Falling action
- Resolution`,
    userPrompt: `Analyze the dramatic structure and progression of the following text.

Text: {text}

Story type: {storyType}
Previous analysis: {previousAnalysis}

Provide a detailed analysis of the dramatic elements and their effectiveness.`,
    validation: {
      requiredFields: [
        'exposition',
        'risingAction',
        'climax',
        'fallingAction',
        'resolution',
      ],
      format:
        /exposition:.*risingAction:.*climax:.*fallingAction:.*resolution:.*/is,
    },
    config: {
      model: 'ollama',
      temperature: 0.3,
      maxTokens: 1000,
    },
  },
};
