/* eslint-disable @typescript-eslint/no-unused-vars */
import { StoryStructure } from './types';
import { CharacterAnalysis } from '@/types/analysis';

export class StoryStructureAnalyzer {
  private text: string;
  private characterAnalysis: CharacterAnalysis;
  private paragraphs: string[];

  constructor(text: string, characterAnalysis: CharacterAnalysis) {
    this.text = text;
    this.characterAnalysis = characterAnalysis;
    this.paragraphs = text.split(/\n\s*\n/);
  }

  public async analyzeStructure(): Promise<StoryStructure> {
    const act = this.determineAct();
    const signpost = this.determineSignpost();
    const journey = this.determineJourney();
    const throughline = this.determineThroughline();
    const { concerns, issues } = this.identifyConcernsAndIssues();

    return {
      act,
      signpost,
      journey,
      throughline,
      concerns,
      issues
    };
  }

  private determineAct(): number {
    // Analyze story progression to determine current act
    const progressionMarkers = {
      setup: [
        /begin/i, /start/i, /introduce/i, /initial/i,
        /first/i, /opening/i, /once upon a time/i
      ],
      confrontation: [
        /conflict/i, /challenge/i, /face/i, /against/i,
        /battle/i, /struggle/i, /fight/i, /attack/i
      ],
      resolution: [
        /resolve/i, /conclude/i, /end/i, /final/i,
        /finish/i, /complete/i, /vanish/i, /extinguish/i
      ]
    };

    const scores = {
      act1: 0,
      act2: 0,
      act3: 0
    };

    this.paragraphs.forEach((paragraph, index) => {
      const position = index / this.paragraphs.length;

      // Weight scores based on position in text
      if (position < 0.3) {
        progressionMarkers.setup.forEach(pattern => {
          if (pattern.test(paragraph)) scores.act1++;
        });
      } else if (position < 0.7) {
        progressionMarkers.confrontation.forEach(pattern => {
          if (pattern.test(paragraph)) scores.act2++;
        });
      } else {
        progressionMarkers.resolution.forEach(pattern => {
          if (pattern.test(paragraph)) scores.act3++;
        });
      }
    });

    // Return act with highest score
    const maxScore = Math.max(scores.act1, scores.act2, scores.act3);
    if (maxScore === scores.act1) return 1;
    if (maxScore === scores.act2) return 2;
    return 3;
  }

  private determineSignpost(): number {
    // Analyze story progress markers to determine current signpost
    const signpostMarkers = [
      // Signpost 1: Initial situation
      [/begin/i, /start/i, /initial/i, /first/i],
      // Signpost 2: Progress
      [/progress/i, /advance/i, /develop/i, /continue/i],
      // Signpost 3: Approach
      [/approach/i, /near/i, /close/i, /prepare/i],
      // Signpost 4: Resolution
      [/resolve/i, /conclude/i, /end/i, /final/i]
    ];

    const scores = signpostMarkers.map((markers, index) => {
      let score = 0;
      this.paragraphs.forEach((paragraph, pIndex) => {
        const position = pIndex / this.paragraphs.length;
        const positionScore = 1 - Math.abs(position - (index / 3));
        
        markers.forEach(pattern => {
          if (pattern.test(paragraph)) {
            score += positionScore;
          }
        });
      });
      return score;
    });

    return scores.indexOf(Math.max(...scores)) + 1;
  }

  private determineJourney(): string {
    // Analyze character journey patterns
    const journeyPatterns = {
      'Discovery': [/discover/i, /find/i, /learn/i, /reveal/i],
      'Growth': [/grow/i, /change/i, /develop/i, /evolve/i],
      'Decline': [/decline/i, /fall/i, /deteriorate/i, /fail/i],
      'Transformation': [/transform/i, /become/i, /convert/i, /alter/i],
      'Achievement': [/achieve/i, /accomplish/i, /succeed/i, /attain/i],
      'Loss': [/lose/i, /lost/i, /miss/i, /fail/i]
    };

    const scores = new Map<string, number>();

    Object.entries(journeyPatterns).forEach(([journey, patterns]) => {
      let score = 0;
      this.paragraphs.forEach(paragraph => {
        patterns.forEach(pattern => {
          if (pattern.test(paragraph)) score++;
        });
      });
      scores.set(journey, score);
    });

    return Array.from(scores.entries())
      .reduce((a, b) => a[1] > b[1] ? a : b)[0];
  }

  private determineThroughline(): string {
    // Analyze main story progression line
    const throughlinePatterns = {
      'Personal Growth': [/personal/i, /self/i, /growth/i, /identity/i],
      'Relationship': [/relationship/i, /connection/i, /bond/i, /together/i],
      'Society': [/society/i, /community/i, /world/i, /people/i],
      'Situation': [/situation/i, /circumstance/i, /condition/i, /state/i]
    };

    const scores = new Map<string, number>();

    Object.entries(throughlinePatterns).forEach(([throughline, patterns]) => {
      let score = 0;
      this.paragraphs.forEach(paragraph => {
        patterns.forEach(pattern => {
          if (pattern.test(paragraph)) score++;
        });
      });
      scores.set(throughline, score);
    });

    return Array.from(scores.entries())
      .reduce((a, b) => a[1] > b[1] ? a : b)[0];
  }

  private identifyConcernsAndIssues(): {
    concerns: string[];
    issues: string[];
  } {
    const concerns: Set<string> = new Set();
    const issues: Set<string> = new Set();

    // Common story concerns and issues
    const concernPatterns = {
      'Survival': [/survive/i, /live/i, /death/i, /life/i],
      'Justice': [/justice/i, /fair/i, /right/i, /wrong/i],
      'Love': [/love/i, /romance/i, /relationship/i, /heart/i],
      'Freedom': [/freedom/i, /liberty/i, /choice/i, /free/i],
      'Truth': [/truth/i, /lie/i, /honest/i, /deception/i],
      'Power': [/power/i, /control/i, /influence/i, /strength/i]
    };

    const issuePatterns = {
      'Trust': [/trust/i, /faith/i, /belief/i, /doubt/i],
      'Responsibility': [/responsible/i, /duty/i, /obligation/i, /burden/i],
      'Morality': [/moral/i, /ethics/i, /right/i, /wrong/i],
      'Identity': [/identity/i, /self/i, /who/i, /become/i],
      'Change': [/change/i, /transform/i, /adapt/i, /evolve/i],
      'Sacrifice': [/sacrifice/i, /give up/i, /lose/i, /cost/i]
    };

    this.paragraphs.forEach(paragraph => {
      Object.entries(concernPatterns).forEach(([concern, patterns]) => {
        patterns.forEach(pattern => {
          if (pattern.test(paragraph)) concerns.add(concern);
        });
      });

      Object.entries(issuePatterns).forEach(([issue, patterns]) => {
        patterns.forEach(pattern => {
          if (pattern.test(paragraph)) issues.add(issue);
        });
      });
    });

    return {
      concerns: Array.from(concerns),
      issues: Array.from(issues)
    };
  }
} 