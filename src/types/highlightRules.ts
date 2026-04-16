export interface HighlightRule {
  id: string;
  type: string;
  pattern: RegExp;
  message: string;
  severity: 'info' | 'warning' | 'error';
  suggestion?: (match: string) => string;
} 