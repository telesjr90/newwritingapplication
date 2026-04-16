import { WritingContextType, WritingSuggestion, WritingSuggestionType } from '@/utils/types/muse';

interface SuggestionTemplate {
  type: WritingSuggestionType;
  context: WritingContextType;
  template: string;
  confidence: number;
}

interface Character {
  id: string;
  name: string;
  traits?: string[];
  relationships?: Map<string, string>;
}

interface CharacterArcStatus {
  development: number;
  consistency: number;
  relationships: Map<string, number>;
}

interface SuggestionContext {
  characterArcs: Map<string, CharacterArcStatus>;
  content: string;
  selection: { start: number; end: number } | null;
}

interface Story {
  getCharacters(): Character[];
  content: string;
  analysis?: any;
}

export class SuggestionEngine {
  private templates: Map<WritingContextType, SuggestionTemplate[]>;
  private defaultConfidence = 0.8;

  constructor() {
    this.templates = this.loadTemplates();
  }

  private loadTemplates(): Map<WritingContextType, SuggestionTemplate[]> {
    const templates = new Map<WritingContextType, SuggestionTemplate[]>();

    // Character Development Templates
    templates.set('character_development', [
      {
        type: 'enhancement',
        context: 'character_development',
        template: 'Consider adding more background details about {character}\'s past to deepen their motivations.',
        confidence: 0.85
      },
      {
        type: 'revision',
        context: 'character_development',
        template: 'The character arc for {character} could be strengthened by showing more internal conflict.',
        confidence: 0.82
      }
    ]);

    // Scene Dynamics Templates
    templates.set('scene_dynamics', [
      {
        type: 'revision',
        context: 'scene_dynamics',
        template: 'The pacing in this scene could be tightened by reducing descriptive passages.',
        confidence: 0.78
      },
      {
        type: 'enhancement',
        context: 'scene_dynamics',
        template: 'Consider adding more tension to this scene through environmental details.',
        confidence: 0.75
      }
    ]);

    // Dialogue Templates
    templates.set('dialogue', [
      {
        type: 'enhancement',
        context: 'dialogue',
        template: 'Add more distinct voice patterns to differentiate between characters in dialogue.',
        confidence: 0.92
      },
      {
        type: 'revision',
        context: 'dialogue',
        template: 'The dialogue could be more natural by including more character-specific mannerisms.',
        confidence: 0.88
      }
    ]);

    return templates;
  }

  async generateCharacterSuggestions(
    story: Story,
    context: SuggestionContext
  ): Promise<WritingSuggestion[]> {
    const suggestions: WritingSuggestion[] = [];
    const characters = story.getCharacters();

    for (const character of characters) {
      const arc = context.characterArcs.get(character.id);

      if (this.needsCharacterDevelopment(character, arc)) {
        const templates = this.templates.get('character_development') || [];
        for (const template of templates) {
          suggestions.push({
            type: template.type,
            context: template.context,
            content: template.template.replace('{character}', character.name),
            confidence: template.confidence
          });
        }
      }

      // Add scene dynamics suggestions
      const sceneTemplates = this.templates.get('scene_dynamics') || [];
      suggestions.push(...sceneTemplates.map(template => ({
        type: template.type,
        context: template.context,
        content: template.template,
        confidence: template.confidence
      })));

      // Add dialogue suggestions if there's dialogue in the content
      if (this.hasDialogue(story.content)) {
        const dialogueTemplates = this.templates.get('dialogue') || [];
        suggestions.push(...dialogueTemplates.map(template => ({
          type: template.type,
          context: template.context,
          content: template.template,
          confidence: template.confidence
        })));
      }
    }

    return this.filterAndRankSuggestions(suggestions);
  }

  private needsCharacterDevelopment(character: Character, arc?: CharacterArcStatus): boolean {
    if (!arc) {return true;}
    return arc.development < 0.7 || arc.consistency < 0.7;
  }

  private hasDialogue(content: string): boolean {
    // Simple check for dialogue markers
    return content.includes('"') || content.includes('"') || content.includes("'");
  }

  private filterAndRankSuggestions(suggestions: WritingSuggestion[]): WritingSuggestion[] {
    // Remove duplicates and sort by confidence
    return Array.from(new Set(suggestions))
      .sort((a, b) => b.confidence - a.confidence)
      .slice(0, 5); // Limit to top 5 suggestions
  }
}
