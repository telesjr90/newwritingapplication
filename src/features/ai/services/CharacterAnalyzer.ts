import type { AnalysisRequest, Mention } from '@/features/ai/services/types/analysis';
import type {
  CharacterDevelopment,
  DramaticaCharacter,
  DramaticaTrait,
} from '@/features/ai/services/types/character';

export class CharacterAnalyzer {
  private readonly archetypePatterns = {
    protagonist: {
      patterns: [/main\s+character/i, /protagonist/i, /central\s+figure/i],
      traits: ['determined', 'active', 'growing', 'central'],
    },
    antagonist: {
      patterns: [/villain/i, /opponent/i, /antagonist/i, /adversary/i],
      traits: ['opposing', 'resistant', 'obstacle', 'conflict'],
    },
    mentor: {
      patterns: [/mentor/i, /guide/i, /teacher/i, /advisor/i],
      traits: ['wise', 'supportive', 'experienced', 'guiding'],
    },
    ally: {
      patterns: [/friend/i, /ally/i, /supporter/i, /companion/i],
      traits: ['loyal', 'helpful', 'supportive', 'trustworthy'],
    },
  };

  private readonly traitPatterns = {
    personality: {
      patterns: [
        /brave/i,
        /confident/i,
        /determined/i,
        /intelligent/i,
        /kind/i,
      ],
      evidence: [/shows/i, /demonstrates/i, /exhibits/i, /reveals/i],
    },
    motivation: {
      patterns: [/wants/i, /desires/i, /seeks/i, /needs/i, /hopes/i],
      evidence: [/because/i, /due\s+to/i, /driven\s+by/i, /motivated\s+by/i],
    },
    relationship: {
      patterns: [/friend/i, /enemy/i, /lover/i, /rival/i, /family/i],
      evidence: [/with/i, /towards/i, /against/i, /alongside/i],
    },
  };

  public async analyzeMainCharacter(
    text: string,
    options: AnalysisRequest['options'] = {}
  ): Promise<DramaticaCharacter> {
    const characters = await this.identifyCharacters(text);
    const mainCharacter = this.findMainCharacter(characters);

    if (!mainCharacter) {
      throw new Error('No main character identified');
    }

    const development = await this.analyzeCharacterDevelopment(
      text,
      mainCharacter.name
    );

    return {
      ...mainCharacter,
      ...development,
      confidence: this.calculateCharacterConfidence(
        mainCharacter.mentions,
        mainCharacter.traits
      ),
    };
  }

  public async analyzeImpactCharacter(
    text: string,
    options: AnalysisRequest['options'] = {}
  ): Promise<DramaticaCharacter> {
    const characters = await this.identifyCharacters(text);
    const mainCharacter = this.findMainCharacter(characters);
    const impactCharacter = this.findImpactCharacter(characters, mainCharacter);

    if (!impactCharacter) {
      throw new Error('No impact character identified');
    }

    const development = await this.analyzeCharacterDevelopment(
      text,
      impactCharacter.name
    );

    return {
      ...impactCharacter,
      ...development,
      confidence: this.calculateCharacterConfidence(
        impactCharacter.mentions,
        impactCharacter.traits
      ),
    };
  }

  private async identifyCharacters(
    text: string
  ): Promise<DramaticaCharacter[]> {
    const characters: DramaticaCharacter[] = [];
    const characterNames = new Set<string>();

    // Extract character names using patterns
    const namePattern = /[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*/g;
    const matches = text.match(namePattern) || [];

    for (const name of matches) {
      if (!characterNames.has(name)) {
        characterNames.add(name);

        const mentions = this.findMentions(text, name);
        const traits = this.identifyTraits(text, name);
        const role = this.determineArchetype(text, name);

        characters.push({
          id: crypto.randomUUID(),
          name,
          type: role,
          importance: 'unknown',
          traits: traits,
          relationships: [],
          description: '',
          arc: '',
          goals: [],
          conflicts: [],
          mentions,
          confidence: 0,
        });
      }
    }

    return characters;
  }

  private findMentions(text: string, name: string): Mention[] {
    const mentions: Mention[] = [];
    const namePattern = new RegExp(`\\b${name}\\b`, 'gi');
    let match;

    while ((match = namePattern.exec(text)) !== null) {
      const start = Math.max(0, match.index - 50);
      const end = Math.min(text.length, match.index + name.length + 50);

      mentions.push({
        text: text.substring(match.index, match.index + name.length),
        index: match.index,
        context: text.substring(start, end),
        confidence: 0.8, // Default confidence for direct name mentions
      });
    }

    return mentions;
  }

  private determineArchetype(text: string, name: string): string {
    for (const [archetype, patterns] of Object.entries(
      this.archetypePatterns
    )) {
      for (const pattern of patterns.patterns) {
        const regex = new RegExp(
          `\\b${name}\\b[^.!?]*?${pattern.source}|${pattern.source}[^.!?]*?\\b${name}\\b`,
          'i'
        );
        if (regex.test(text)) {
          return archetype;
        }
      }
    }

    return 'unknown';
  }

  private identifyTraits(text: string, name: string): DramaticaTrait[] {
    const traits: DramaticaTrait[] = [];

    for (const [category, patterns] of Object.entries(this.traitPatterns)) {
      for (const pattern of patterns.patterns) {
        const regex = new RegExp(
          `\\b${name}\\b[^.!?]*?${pattern.source}|${pattern.source}[^.!?]*?\\b${name}\\b`,
          'gi'
        );
        const matches = text.match(regex) || [];
        if (matches.length > 0) {
          traits.push({
            id: crypto.randomUUID(),
            name: pattern.source.replace(/[\\^$.*+?()[\]{}|]/g, ''),
            category,
            value: Math.min(matches.length / 10, 1),
            strength: Math.min(matches.length / 10, 1),
            evidence: matches.map(match => match.trim()),
            description: `Trait identified from ${matches.length} occurrences`,
          });
        }
      }
    }

    return traits;
  }

  private findMainCharacter(
    characters: DramaticaCharacter[]
  ): DramaticaCharacter | undefined {
    return characters.reduce((main, current) => {
      if (!main) {return current;}
      const mainScore = this.calculateCharacterScore(main);
      const currentScore = this.calculateCharacterScore(current);
      return currentScore > mainScore ? current : main;
    }, undefined as DramaticaCharacter | undefined);
  }

  private findImpactCharacter(
    characters: DramaticaCharacter[],
    mainCharacter?: DramaticaCharacter
  ): DramaticaCharacter | undefined {
    if (!mainCharacter || characters.length < 2) {return undefined;}

    return characters
      .filter(char => char.id !== mainCharacter.id)
      .reduce((impact, current) => {
        if (!impact) {return current;}
        const impactScore = this.calculateImpactScore(impact, mainCharacter);
        const currentScore = this.calculateImpactScore(current, mainCharacter);
        return currentScore > impactScore ? current : impact;
      }, undefined as DramaticaCharacter | undefined);
  }

  private calculateCharacterConfidence(
    mentions: Mention[],
    traits: DramaticaTrait[]
  ): number {
    const mentionScore = Math.min(mentions.length / 10, 1);
    const traitScore =
      traits.length > 0
        ? Math.min(
            traits.reduce((sum, trait) => sum + trait.strength, 0) /
              traits.length,
            1
          )
        : 0;
    return (mentionScore + traitScore) / 2;
  }

  private calculateImpactScore(
    character: DramaticaCharacter,
    mainCharacter: DramaticaCharacter
  ): number {
    // Implementation would calculate the impact score
    return 0;
  }

  private calculateCharacterScore(character: DramaticaCharacter): number {
    // Implementation would calculate the character score
    return 0;
  }

  private async analyzeCharacterDevelopment(
    text: string,
    name: string
  ): Promise<CharacterDevelopment> {
    return {
      motivation: this.determineMotivation(text, name),
      methodology: this.determineMethodology(text, name),
      evaluationMethod: this.determineEvaluationMethod(text, name),
      purpose: this.determinePurpose(text, name),
      throughline: this.determineThroughline(text, name),
    };
  }

  private determineMotivation(text: string, name: string): string {
    // Implementation would determine character motivation
    return '';
  }

  private determineMethodology(text: string, name: string): string {
    // Implementation would determine character methodology
    return '';
  }

  private determineEvaluationMethod(text: string, name: string): string {
    // Implementation would determine character evaluation method
    return '';
  }

  private determinePurpose(text: string, name: string): string {
    // Implementation would determine character purpose
    return '';
  }

  private determineThroughline(text: string, name: string): string {
    // Implementation would determine character throughline
    return '';
  }

  private extractContext(text: string, match: string): string {
    // Implementation would extract context around a match
    return '';
  }
}
