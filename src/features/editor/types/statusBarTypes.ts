export interface EditorStatusBarProps {
  position: { line: number; column: number };
  wordCount: number;
  characterCount: number;
  readTime: string;
  sentiment?: number;
  complexity?: number;
  readability?: number;
  isAnalyzing?: boolean;
}
