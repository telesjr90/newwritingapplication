import type {
  AnalysisProgress,
  AnalysisResult,
  Character,
  DocumentSegment,
  Emotion,
  Scene,
  StoryPoint,
  StyleMetrics,
  Theme,
} from '@/analysis/engines/dramatica/components/types/analysis';

export type { AnalysisProgress, AnalysisResult };

export interface EditorProps {
  initialContent?: string;
  onChange?: (content: string) => void;
  onSave?: (content: string) => void;
}

export interface EditorStats {
  words: number;
  sentences: number;
  paragraphs: number;
  readability: {
    grade: number;
    level: string;
  };
  readingLevel: string;
  writingStyle: string;
  characters?: Character[];
  scenes?: Scene[];
  themes?: Theme[];
  emotions?: Emotion[];
  storyPoints?: StoryPoint[];
  styleMetrics?: StyleMetrics;
  references?: Reference[];
}

export interface Reference {
  id: string;
  title: string;
  selectedText: string;
  comment?: string;
  files: Array<{
    id: string;
    name: string;
    type: 'url' | 'image' | 'text' | 'video' | 'music';
    url: string;
  }>;
}

export interface AnalysisParams {
  documentId: string;
  content: string;
  segments: DocumentSegment[];
  lastAnalysisState: Partial<AnalysisResult>;
  onAnalysisComplete?: (result: AnalysisResult) => void;
}

export interface EditorSelection {
  startLine: number;
  endLine: number;
  startColumn: number;
  endColumn: number;
  selectedText: string;
}

export interface EditorPosition {
  line: number;
  column: number;
}

export interface EditorRange {
  start: EditorPosition;
  end: EditorPosition;
}

export interface EditorDecoration {
  range: EditorRange;
  options: {
    className?: string;
    inlineClassName?: string;
    hoverMessage?: string;
    isWholeLine?: boolean;
    linesDecorationsClassName?: string;
    marginClassName?: string;
    zIndex?: number;
  };
}

export interface EditorViewState {
  scrollTop: number;
  scrollLeft: number;
  firstPosition: EditorPosition;
  firstPositionDeltaTop: number;
}

export interface EditorOptions {
  readOnly?: boolean;
  lineNumbers?: 'on' | 'off' | 'relative';
  wordWrap?: 'on' | 'off' | 'wordWrapColumn' | 'bounded';
  minimap?: {
    enabled: boolean;
  };
  fontSize?: number;
  fontFamily?: string;
  tabSize?: number;
  insertSpaces?: boolean;
  autoIndent?: boolean;
  formatOnType?: boolean;
  formatOnPaste?: boolean;
  dragAndDrop?: boolean;
  links?: boolean;
  multiCursorModifier?: 'altKey' | 'ctrlKey' | 'metaKey';
  accessibilitySupport?: 'auto' | 'off' | 'on';
  autoClosingBrackets?: 'always' | 'languageDefined' | 'beforeWhitespace' | 'never';
  autoClosingQuotes?: 'always' | 'languageDefined' | 'beforeWhitespace' | 'never';
  autoSurround?: 'languageDefined' | 'quotes' | 'brackets' | 'never';
  bracketPairColorization?: {
    enabled: boolean;
  };
  guides?: {
    indentation: boolean;
    bracketPairs: boolean;
    highlightActiveIndentation: boolean;
    highlightActiveBracketPair: boolean;
  };
}

export interface SegmentAnalysis {
  id: string;
  content: string;
  sentiment: number;
  complexity: number;
  readability: number;
  characterCount: number;
  wordCount: number;
  keywords?: string[];
}

export interface DocumentSegment {
  id: string;
  title: string;
  content: string;
  startLine: number;
  endLine: number;
}

