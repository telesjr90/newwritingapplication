import { StoryGoal, StoryTheme, DramaticaAnalysis } from './types';
import { CharacterAnalysis } from '@/types/analysis';
import { createLogger } from '@/utils/logger';

const logger = createLogger('dramatica:patternRecognition');

export class PatternRecognizer {
  private text: string;
  private characterAnalysis: CharacterAnalysis;
  private paragraphs: string[];

  constructor(text: string, characterAnalysis: CharacterAnalysis) {
    this.text = text;
    this.characterAnalysis = characterAnalysis;
    this.paragraphs = text.split(/\n\s*\n/);
  }

  public async analyzePatterns(): Promise<{
    goal: StoryGoal;
    theme: StoryTheme;
  }> {
    try {
      logger.info('Starting pattern analysis');
      return {
        goal: await this.identifyStoryGoal(),
        theme: await this.identifyStoryTheme()
      };
    } catch (error) {
      logger.error('Pattern analysis failed', { error });
      throw error;
    }
  }

  private async identifyStoryGoal(): Promise<StoryGoal> {
    const goalTypes = {
      obtaining: [/obtain/i, /acquire/i, /get/i, /gain/i, /find/i],
      doing: [/do/i, /perform/i, /accomplish/i, /achieve/i, /complete/i],
      learning: [/learn/i, /study/i, /understand/i, /discover/i, /realize/i],
      understanding: [/comprehend/i, /grasp/i, /know/i, /perceive/i, /recognize/i],
      becoming: [/become/i, /transform/i, /change/i, /grow/i, /develop/i],
      conceptualizing: [/conceive/i, /imagine/i, /create/i, /devise/i, /invent/i]
    };

    // Find goal type with strongest evidence
    const goalScores = new Map<string, { score: number; evidence: string[] }>();
    
    Object.entries(goalTypes).forEach(([type, patterns]) => {
      const evidence: string[] = [];
      let score = 0;

      this.paragraphs.forEach(paragraph => {
        patterns.forEach(pattern => {
          if (pattern.test(paragraph)) {
            score++;
            evidence.push(paragraph);
          }
        });
      });

      goalScores.set(type, { score, evidence });
    });

    // Determine the primary goal type
    const [goalType, { evidence }] = Array.from(goalScores.entries())
      .reduce((a, b) => (a[1].score > b[1].score ? a : b));

    // Analyze goal components
    const requirements = this.findPatternMatches([/need/i, /require/i, /must/i, /should/i]);
    const consequences = this.findPatternMatches([/if not/i, /otherwise/i, /or else/i, /consequence/i]);
    const costs = this.findPatternMatches([/cost/i, /price/i, /sacrifice/i, /lose/i]);
    const dividends = this.findPatternMatches([/reward/i, /benefit/i, /gain/i, /achieve/i]);
    const prerequisites = this.findPatternMatches([/before/i, /first/i, /prerequisite/i, /preparation/i]);
    const preconditions = this.findPatternMatches([/only if/i, /condition/i, /depend/i, /require/i]);
    const forewarnings = this.findPatternMatches([/warning/i, /sign/i, /indicate/i, /suggest/i]);
    const obstacles = this.findPatternMatches([/obstacle/i, /challenge/i, /problem/i, /difficulty/i]);

    return {
      type: goalType as StoryGoal['type'],
      description: evidence[0] || 'Undetermined',
      obstacles,
      requirements,
      consequences,
      costs,
      dividends,
      prerequisites,
      preconditions,
      forewarnings
    };
  }

  private async identifyStoryTheme(): Promise<StoryTheme> {
    const themePatterns = {
      issues: {
        trust: [/trust/i, /faith/i, /belief/i, /confidence/i],
        justice: [/justice/i, /fairness/i, /right/i, /wrong/i],
        morality: [/moral/i, /ethics/i, /good/i, /evil/i],
        responsibility: [/responsibility/i, /duty/i, /obligation/i],
        identity: [/identity/i, /self/i, /who/i, /nature/i],
        change: [/change/i, /transformation/i, /evolution/i]
      },
      counterpoints: {
        trust: [/doubt/i, /skepticism/i, /suspicion/i],
        justice: [/injustice/i, /unfairness/i, /bias/i],
        morality: [/immorality/i, /corruption/i, /sin/i],
        responsibility: [/irresponsibility/i, /neglect/i, /avoidance/i],
        identity: [/confusion/i, /loss/i, /uncertainty/i],
        change: [/stasis/i, /resistance/i, /stability/i]
      }
    };

    // Find the dominant theme
    let dominantIssue = '';
    let maxScore = 0;
    let counterpoint = '';

    Object.entries(themePatterns.issues).forEach(([issue, patterns]) => {
      let score = 0;
      this.paragraphs.forEach(paragraph => {
        patterns.forEach(pattern => {
          if (pattern.test(paragraph)) score++;
        });
      });

      if (score > maxScore) {
        maxScore = score;
        dominantIssue = issue;
        // Find corresponding counterpoint
        const counterPatterns = themePatterns.counterpoints[issue as keyof typeof themePatterns.counterpoints];
        counterpoint = this.findStrongestPattern(counterPatterns) || 'Undetermined';
      }
    });

    // Analyze theme components
    const problem = this.findProblemStatement(dominantIssue);
    const solution = this.findSolutionStatement(dominantIssue);
    const symptoms = this.findPatternMatches([/symptom/i, /sign/i, /indication/i, /manifest/i]);
    const response = this.findPatternMatches([/response/i, /reaction/i, /answer/i, /reply/i]);
    const catalyst = this.findPatternMatches([/catalyst/i, /trigger/i, /cause/i, /spark/i]);
    const inhibitor = this.findPatternMatches([/inhibit/i, /prevent/i, /block/i, /stop/i]);

    return {
      issue: dominantIssue,
      counterpoint,
      problem,
      solution,
      symptoms,
      response,
      catalyst,
      inhibitor
    };
  }

  private findPatternMatches(patterns: RegExp[]): string[] {
    const matches: string[] = [];
    this.paragraphs.forEach(paragraph => {
      patterns.forEach(pattern => {
        if (pattern.test(paragraph)) {
          const sentences = paragraph.split(/[.!?]+/).filter(s => pattern.test(s));
          matches.push(...sentences.map(s => s.trim()));
        }
      });
    });
    return [...new Set(matches)];
  }

  private findStrongestPattern(patterns: RegExp[]): string {
    let strongestMatch = '';
    let maxScore = 0;

    this.paragraphs.forEach(paragraph => {
      patterns.forEach(pattern => {
        const matches = paragraph.match(pattern);
        if (matches && matches.length > maxScore) {
          maxScore = matches.length;
          strongestMatch = paragraph;
        }
      });
    });

    return strongestMatch;
  }

  private findProblemStatement(issue: string): string {
    const problemPatterns = [
      new RegExp(`${issue}.*problem`, 'i'),
      new RegExp(`problem.*${issue}`, 'i'),
      /struggle/i,
      /challenge/i,
      /difficulty/i
    ];

    const matches = this.findPatternMatches(problemPatterns);
    return matches[0] || 'Undetermined';
  }

  private findSolutionStatement(issue: string): string {
    const solutionPatterns = [
      new RegExp(`${issue}.*solution`, 'i'),
      new RegExp(`solution.*${issue}`, 'i'),
      /resolve/i,
      /solve/i,
      /answer/i
    ];

    const matches = this.findPatternMatches(solutionPatterns);
    return matches[0] || 'Undetermined';
  }
} 