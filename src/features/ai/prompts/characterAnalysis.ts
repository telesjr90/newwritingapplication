import { SHARED_CONTEXT } from '@/features/ai/prompts/index';
import { PromptLibrary } from '@/features/ai/prompts/types';

export const characterAnalysisPrompts: PromptLibrary = {
  mainCharacterAnalysis: {
    systemPrompt: `${SHARED_CONTEXT}
Focus on analyzing the main character:
- Character traits and personality
- Goals and motivations
- Internal conflicts
- Character arc and development
- Relationships with other characters`,
    userPrompt: `Analyze the main character in the following text.

Text: {text}

Previous character context (if any):
{characterContext}

Provide a detailed analysis of the main character's traits, development, and relationships.`,
    validation: {
      requiredFields: [
        'traits',
        'goals',
        'conflicts',
        'development',
        'relationships',
      ],
      format: /traits:.*goals:.*conflicts:.*development:.*relationships:.*/is,
    },
    config: {
      model: 'meta-llama-3-70b',
      temperature: 0.4,
      maxTokens: 1500,
    },
  },

  characterRelationships: {
    systemPrompt: `${SHARED_CONTEXT}
Focus on analyzing character relationships:
- Relationship dynamics
- Power structures
- Emotional connections
- Conflicts and resolutions
- Impact on plot development`,
    userPrompt: `Analyze the relationships between characters in the following text.

Text: {text}

Character list:
{characters}

Provide a detailed analysis of the key relationships and their development.`,
    validation: {
      requiredFields: ['dynamics', 'connections', 'conflicts', 'development'],
      format: /dynamics:.*connections:.*conflicts:.*development:.*/is,
    },
    config: {
      model: 'qwen-deepseek-v3',
      temperature: 0.3,
      maxTokens: 1200,
    },
  },

  characterArcAnalysis: {
    systemPrompt: `${SHARED_CONTEXT}
Focus on analyzing character arcs:
- Initial state
- Key turning points
- Growth and change
- Resolution
- Impact on theme`,
    userPrompt: `Analyze the character arc for the specified character in the following text.

Text: {text}

Character: {characterName}
Previous analysis: {previousAnalysis}

Provide a detailed analysis of the character's development arc.`,
    validation: {
      requiredFields: [
        'initialState',
        'turningPoints',
        'growth',
        'resolution',
        'thematicImpact',
      ],
      format:
        /initialState:.*turningPoints:.*growth:.*resolution:.*thematicImpact:.*/is,
    },
    config: {
      model: 'ollama',
      temperature: 0.3,
      maxTokens: 1000,
    },
  },
};
