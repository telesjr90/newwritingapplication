import { Character, CharacterAnalysis } from '@/types/analysis';
import { StoryDomain, ThematicElement, DomainAnalysisResult, DomainEvidence } from './types';
import { createLogger } from '@/utils/logger';

const logger = createLogger('dramatica:domainAnalysis');

export class DomainAnalyzer {
  private characterAnalysis: CharacterAnalysis;
  private text: string;
  private paragraphs: string[];
  private domainEvidence: Map<string, DomainEvidence[]>;

  constructor(text: string, characterAnalysis: CharacterAnalysis) {
    this.text = text;
    this.characterAnalysis = characterAnalysis;
    this.paragraphs = text.split(/\n\s*\n/);
    this.domainEvidence = new Map();
  }

  public async analyzeDomains(): Promise<DomainAnalysisResult> {
    try {
      logger.info('Starting domain analysis');

      // Validate input
      if (!this.text || this.text.trim().length === 0) {
        throw new Error('Empty text input');
      }

      if (this.paragraphs.length === 0) {
        throw new Error('No paragraphs found in text');
      }

      if (!this.characterAnalysis || !this.characterAnalysis.characters) {
        throw new Error('Invalid character analysis data');
      }

      const mainCharacter = this.identifyMainCharacter();
      const impactCharacter = this.identifyImpactCharacter();

      const mainCharacterDomain = this.determineCharacterDomain(mainCharacter);
      const impactCharacterDomain = this.determineCharacterDomain(impactCharacter);
      const overallStoryDomain = this.determineOverallStoryDomain();
      const subjectiveStoryDomain = this.determineSubjectiveStoryDomain();
      const thematicElements = this.identifyThematicElements();

      const result: DomainAnalysisResult = {
        mainCharacterDomain,
        impactCharacterDomain,
        overallStoryDomain,
        subjectiveStoryDomain,
        thematicElements,
        confidence: this.calculateConfidence()
      };

      logger.info('Domain analysis completed', { result });
      return result;
    } catch (error) {
      logger.error('Domain analysis failed', { error });
      throw error;
    }
  }

  private identifyMainCharacter(): Character {
    const mainCharacters = this.characterAnalysis.mainCharacters;
    if (mainCharacters.length === 0) {
      throw new Error('No main character found in analysis');
    }
    
    const character = this.characterAnalysis.characters.find(
      c => c.name === mainCharacters[0]
    );

    if (!character) {
      throw new Error('Main character not found in character list');
    }

    return character;
  }

  private identifyImpactCharacter(): Character {
    const mainCharacter = this.identifyMainCharacter();
    const relationships = this.characterAnalysis.relationships
      .filter(r => r.source === mainCharacter.name || r.target === mainCharacter.name)
      .sort((a, b) => {
        // Consider both relationship strength and interaction count
        const scoreA = a.strength * Math.log(a.interactions + 1);
        const scoreB = b.strength * Math.log(b.interactions + 1);
        return scoreB - scoreA;
      });

    if (relationships.length === 0) {
      throw new Error('No impact character found');
    }

    const impactCharacterName = relationships[0].source === mainCharacter.name
      ? relationships[0].target
      : relationships[0].source;

    const character = this.characterAnalysis.characters.find(
      c => c.name === impactCharacterName
    );

    if (!character) {
      throw new Error('Impact character not found in character list');
    }

    return character;
  }

  private determineCharacterDomain(character: Character): StoryDomain {
    const characterParagraphs = this.paragraphs.filter(p => p.includes(character.name));
    const evidence = this.analyzeCharacterContext(character, characterParagraphs);
    
    // Store evidence for confidence calculation
    this.domainEvidence.set(character.name, evidence);

    // Return domain with highest score
    return evidence.reduce((a, b) => a.score > b.score ? a : b).domain;
  }

  private analyzeCharacterContext(
    character: Character,
    paragraphs: string[]
  ): DomainEvidence[] {
    const domainPatterns = {
      [StoryDomain.Universe]: {
        patterns: [
          /situation/i, /circumstance/i, /position/i, /condition/i,
          /state of affairs/i, /predicament/i, /environment/i, /setting/i
        ],
        contextual: [
          /fixed/i, /unchanging/i, /permanent/i, /static/i,
          /external/i, /surrounding/i
        ]
      },
      [StoryDomain.Physics]: {
        patterns: [
          /activity/i, /action/i, /task/i, /endeavor/i,
          /attempt/i, /effort/i, /movement/i, /process/i
        ],
        contextual: [
          /dynamic/i, /changing/i, /active/i, /moving/i,
          /physical/i, /doing/i
        ]
      },
      [StoryDomain.Psychology]: {
        patterns: [
          /feeling/i, /emotion/i, /attitude/i, /mood/i,
          /temperament/i, /disposition/i, /state of mind/i
        ],
        contextual: [
          /internal/i, /personal/i, /mental/i, /emotional/i,
          /psychological/i, /mindset/i
        ]
      },
      [StoryDomain.Mind]: {
        patterns: [
          /thought/i, /belief/i, /opinion/i, /consideration/i,
          /contemplation/i, /manipulation/i, /understanding/i
        ],
        contextual: [
          /thinking/i, /processing/i, /analyzing/i, /reasoning/i,
          /intellectual/i, /cognitive/i
        ]
      }
    };

    return Object.entries(domainPatterns).map(([domain, { patterns, contextual }]) => {
      let score = 0;
      const evidence: string[] = [];

      paragraphs.forEach(paragraph => {
        // Check for direct patterns
        patterns.forEach(pattern => {
          if (pattern.test(paragraph)) {
            score += 1;
            evidence.push(paragraph);
          }
        });

        // Check for contextual patterns with proximity to character name
        contextual.forEach(pattern => {
          if (pattern.test(paragraph)) {
            const sentences = paragraph.split(/[.!?]+/);
            const relevantSentences = sentences.filter(s => 
              s.includes(character.name) && pattern.test(s)
            );
            if (relevantSentences.length > 0) {
              score += 0.5;
              evidence.push(...relevantSentences);
            }
          }
        });
      });

      return {
        domain: domain as StoryDomain,
        score,
        evidence: [...new Set(evidence)]
      };
    });
  }

  private determineOverallStoryDomain(): StoryDomain {
    const evidence = this.analyzeStoryContext(this.paragraphs);
    this.domainEvidence.set('overall', evidence);
    return evidence.reduce((a, b) => a.score > b.score ? a : b).domain;
  }

  private analyzeStoryContext(paragraphs: string[]): DomainEvidence[] {
    // Similar to analyzeCharacterContext but with story-specific patterns
    const storyPatterns = {
      [StoryDomain.Universe]: {
        patterns: [
          /world/i, /society/i, /environment/i, /era/i,
          /period/i, /setting/i, /universe/i, /realm/i
        ],
        contextual: [
          /state of/i, /condition of/i, /nature of/i,
          /fixed/i, /unchanging/i
        ]
      },
      [StoryDomain.Physics]: {
        patterns: [
          /battle/i, /journey/i, /quest/i, /mission/i,
          /adventure/i, /conflict/i, /action/i
        ],
        contextual: [
          /undertake/i, /perform/i, /execute/i,
          /accomplish/i, /achieve/i
        ]
      },
      [StoryDomain.Psychology]: {
        patterns: [
          /transformation/i, /growth/i, /change/i, /development/i,
          /evolution/i, /realization/i, /awareness/i
        ],
        contextual: [
          /become/i, /realize/i, /understand/i,
          /learn/i, /discover/i
        ]
      },
      [StoryDomain.Mind]: {
        patterns: [
          /discovery/i, /understanding/i, /knowledge/i, /truth/i,
          /revelation/i, /enlightenment/i, /wisdom/i
        ],
        contextual: [
          /think/i, /contemplate/i, /consider/i,
          /analyze/i, /examine/i
        ]
      }
    };

    return Object.entries(storyPatterns).map(([domain, { patterns, contextual }]) => {
      let score = 0;
      const evidence: string[] = [];

      paragraphs.forEach(paragraph => {
        patterns.forEach(pattern => {
          if (pattern.test(paragraph)) {
            score += 1;
            evidence.push(paragraph);
          }
        });

        contextual.forEach(pattern => {
          if (pattern.test(paragraph)) {
            score += 0.5;
            evidence.push(paragraph);
          }
        });
      });

      return {
        domain: domain as StoryDomain,
        score,
        evidence: [...new Set(evidence)]
      };
    });
  }

  private determineSubjectiveStoryDomain(): StoryDomain {
    const mainCharacter = this.identifyMainCharacter();
    const impactCharacter = this.identifyImpactCharacter();

    const interactionParagraphs = this.paragraphs.filter(p => 
      p.includes(mainCharacter.name) && p.includes(impactCharacter.name)
    );

    const evidence = this.analyzeInteractionContext(
      interactionParagraphs,
      mainCharacter,
      impactCharacter
    );

    this.domainEvidence.set('subjective', evidence);
    return evidence.reduce((a, b) => a.score > b.score ? a : b).domain;
  }

  private analyzeInteractionContext(
    paragraphs: string[],
    mainCharacter: Character,
    impactCharacter: Character
  ): DomainEvidence[] {
    const interactionPatterns = {
      [StoryDomain.Universe]: {
        patterns: [
          /between/i, /relationship/i, /connection/i,
          /bond/i, /link/i, /together/i
        ],
        contextual: [
          /share/i, /common/i, /mutual/i,
          /both/i, /either/i
        ]
      },
      [StoryDomain.Physics]: {
        patterns: [
          /interact/i, /engage/i, /deal/i, /approach/i,
          /handle/i, /treat/i, /act/i
        ],
        contextual: [
          /toward/i, /against/i, /with/i,
          /alongside/i, /through/i
        ]
      },
      [StoryDomain.Psychology]: {
        patterns: [
          /feel about/i, /emotional/i, /personal/i,
          /intimate/i, /private/i, /inner/i
        ],
        contextual: [
          /sense/i, /perceive/i, /experience/i,
          /react to/i, /respond to/i
        ]
      },
      [StoryDomain.Mind]: {
        patterns: [
          /understand/i, /comprehend/i, /realize/i,
          /grasp/i, /perceive/i, /know/i
        ],
        contextual: [
          /think about/i, /consider/i, /reflect on/i,
          /analyze/i, /evaluate/i
        ]
      }
    };

    return Object.entries(interactionPatterns).map(([domain, { patterns, contextual }]) => {
      let score = 0;
      const evidence: string[] = [];

      paragraphs.forEach(paragraph => {
        patterns.forEach(pattern => {
          if (pattern.test(paragraph)) {
            score += 1;
            evidence.push(paragraph);
          }
        });

        contextual.forEach(pattern => {
          if (pattern.test(paragraph)) {
            const sentences = paragraph.split(/[.!?]+/);
            const relevantSentences = sentences.filter(s => 
              s.includes(mainCharacter.name) && 
              s.includes(impactCharacter.name) && 
              pattern.test(s)
            );
            if (relevantSentences.length > 0) {
              score += 0.5;
              evidence.push(...relevantSentences);
            }
          }
        });
      });

      return {
        domain: domain as StoryDomain,
        score,
        evidence: [...new Set(evidence)]
      };
    });
  }

  private identifyThematicElements(): ThematicElement[] {
    const elements: ThematicElement[] = [];
    
    // Common thematic patterns with categories
    const thematicPatterns = [
      {
        name: 'Pursuit',
        pattern: /pursue|seek|chase|hunt|search|quest|goal|aspire|strive/i,
        category: 'activity',
        contextPatterns: [
          /goal|target|objective|aim|purpose|mission|dream|desire|ambition/i,
          /achievement|accomplishment|attainment|success|victory|triumph/i
        ]
      },
      {
        name: 'Understanding',
        pattern: /understand|comprehend|realize|know|learn|discover|explore|study|investigate/i,
        category: 'knowledge',
        contextPatterns: [
          /truth|meaning|wisdom|insight|knowledge|understanding|enlightenment/i,
          /revelation|discovery|epiphany|realization|awareness|consciousness/i
        ]
      },
      {
        name: 'Commitment',
        pattern: /commit|dedicate|devote|pledge|promise|vow|swear|undertake|bind/i,
        category: 'decision',
        contextPatterns: [
          /loyalty|duty|obligation|responsibility|dedication|allegiance/i,
          /honor|faith|trust|bond|oath|promise|covenant|contract/i
        ]
      },
      {
        name: 'Change',
        pattern: /change|transform|evolve|develop|grow|adapt|shift|alter|modify/i,
        category: 'progress',
        contextPatterns: [
          /progress|improvement|advancement|development|evolution|growth/i,
          /transformation|metamorphosis|conversion|transition|adjustment/i
        ]
      },
      {
        name: 'Connection',
        pattern: /connect|bond|relate|link|unite|join|attach|bind|associate/i,
        category: 'relationship',
        contextPatterns: [
          /together|shared|mutual|common|joint|collective|combined/i,
          /relationship|partnership|alliance|association|connection|bond/i
        ]
      },
      {
        name: 'Conflict',
        pattern: /conflict|struggle|fight|oppose|resist|battle|clash|confront|challenge/i,
        category: 'challenge',
        contextPatterns: [
          /against|versus|between|opposition|resistance|confrontation/i,
          /struggle|battle|war|combat|contest|competition|rivalry/i
        ]
      },
      {
        name: 'Identity',
        pattern: /identity|self|who|am|become|define|represent|embody|personify/i,
        category: 'character',
        contextPatterns: [
          /self|identity|personality|character|nature|essence|core/i,
          /true|authentic|genuine|real|actual|natural|inherent/i
        ]
      },
      {
        name: 'Power',
        pattern: /power|control|influence|dominate|rule|govern|command|direct|lead/i,
        category: 'influence',
        contextPatterns: [
          /authority|control|dominion|command|leadership|rule/i,
          /strength|force|might|potency|capability|ability/i
        ]
      }
    ];

    thematicPatterns.forEach(theme => {
      const evidence = this.paragraphs.filter(p => {
        // Check for main pattern
        const hasMainPattern = theme.pattern.test(p);
        if (!hasMainPattern) return false;

        // Check for context patterns
        const contextMatches = theme.contextPatterns.some(cp => cp.test(p));
        if (!contextMatches) return false;

        // Check for meaningful content
        const wordCount = p.split(/\s+/).length;
        return wordCount >= 10; // Only consider substantial paragraphs
      });

      if (evidence.length > 0) {
        // Calculate strength based on multiple factors
        const paragraphCount = this.paragraphs.length;
        const coverageRatio = evidence.length / paragraphCount;
        const averageLength = evidence.reduce((sum, p) => sum + p.split(/\s+/).length, 0) / evidence.length;
        const lengthFactor = Math.min(averageLength / 50, 1); // Normalize by expected paragraph length

        // Calculate pattern frequency
        const patternMatches = evidence.reduce((count, p) => {
          const mainMatches = (p.match(theme.pattern) || []).length;
          const contextMatches = theme.contextPatterns.reduce((sum, cp) => 
            sum + (p.match(cp) || []).length, 0
          );
          return count + mainMatches + contextMatches;
        }, 0);
        const frequencyFactor = Math.log1p(patternMatches) / Math.log1p(paragraphCount);

        // Combine factors for final strength
        const strength = Math.min(
          (coverageRatio * 0.4 + lengthFactor * 0.3 + frequencyFactor * 0.3) * 2,
          1
        );

        elements.push({
          name: theme.name,
          category: theme.category,
          evidence: evidence,
          strength: strength
        });
      }
    });

    // Sort by strength and filter out weak elements
    return elements
      .sort((a, b) => b.strength - a.strength)
      .filter(e => e.strength >= 0.2); // Only keep elements with significant strength
  }

  private calculateConfidence(): number {
    let totalScore = 0;
    let maxPossibleScore = 0;

    // Calculate confidence based on evidence strength and consistency
    this.domainEvidence.forEach((evidence, key) => {
      const maxScore = evidence.reduce((a, b) => a.score > b.score ? a : b).score;
      const totalEvidence = evidence.reduce((sum, e) => sum + e.evidence.length, 0);
      
      // Avoid division by zero
      const totalScores = evidence.reduce((sum, e) => sum + e.score, 0);
      const consistencyScore = totalScores === 0 ? 0 : maxScore / totalScores;
      
      // Increase evidence weight impact
      const evidenceWeight = Math.log1p(totalEvidence) * 1.5;
      
      totalScore += maxScore * consistencyScore * evidenceWeight;
      // Reduce the maximum possible score to make confidence calculation less conservative
      maxPossibleScore += this.paragraphs.length * 1.5;
    });

    // Handle edge cases
    if (maxPossibleScore === 0 || this.paragraphs.length === 0) {
      return 0;
    }

    // Apply a more generous normalization
    const normalizedScore = (totalScore / maxPossibleScore) * 1.25;
    return Math.min(Math.max(normalizedScore, 0), 1);
  }
} 