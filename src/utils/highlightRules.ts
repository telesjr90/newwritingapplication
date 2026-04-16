import { HighlightRule } from '@/utils/types/highlightRules';

const passiveVoiceRules: HighlightRule[] = [
  {
    id: 'passive-voice-be',
    type: 'Passive Voice',
    pattern: /\b(?:am|is|are|was|were|be|been|being)\s+\w+ed\b/gi,
    message: 'Consider using active voice for clearer writing',
    severity: 'warning',
    suggestion: (match) => {
      // This is a simple suggestion - in practice, you'd want more sophisticated transformation
      return 'actively rephrase this';
    },
  },
];

const wordyPhraseRules: HighlightRule[] = [
  {
    id: 'wordy-in-order-to',
    type: 'Wordy Phrase',
    pattern: /\bin order to\b/gi,
    message: 'Consider using "to" instead of "in order to"',
    severity: 'info',
    suggestion: () => 'to',
  },
  {
    id: 'wordy-due-to-the-fact-that',
    type: 'Wordy Phrase',
    pattern: /\bdue to the fact that\b/gi,
    message: 'Consider using "because" instead',
    severity: 'info',
    suggestion: () => 'because',
  },
];

const redundantWordsRules: HighlightRule[] = [
  {
    id: 'redundant-very',
    type: 'Redundant Word',
    pattern: /\bvery\s+\w+/gi,
    message: 'Consider removing "very" or using a stronger word',
    severity: 'info',
  },
  {
    id: 'redundant-really',
    type: 'Redundant Word',
    pattern: /\breally\s+\w+/gi,
    message: 'Consider removing "really" or using a stronger word',
    severity: 'info',
  },
];

const spellingGrammarRules: HighlightRule[] = [
  {
    id: 'its-it\'s',
    type: 'Grammar',
    pattern: /\bits\s+(?=\w+ing\b)|its\s+(?=\w+ed\b)|its\s+(?=here|there|now|then\b)/gi,
    message: 'Did you mean "it\'s" (it is)?',
    severity: 'error',
    suggestion: () => 'it\'s',
  },
  {
    id: 'their-there-they\'re',
    type: 'Grammar',
    pattern: /\b(their|there|they're)\b/gi,
    message: 'Make sure you\'re using the correct form (their/there/they\'re)',
    severity: 'warning',
  },
];

export const getAllRules = (): HighlightRule[] => [
  ...passiveVoiceRules,
  ...wordyPhraseRules,
  ...redundantWordsRules,
  ...spellingGrammarRules,
]; 
