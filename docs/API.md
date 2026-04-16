# API Documentation

## Text Analysis API

### analyzeText
Analyzes text content and returns highlights and suggestions.

```typescript
function analyzeText(
  text: string,
  rules: HighlightRule[]
): { highlights: HighlightInfo[]; suggestions: Suggestion[] }
```

#### Parameters
- `text`: The text content to analyze
- `rules`: Array of highlight rules to apply

#### Returns
- `highlights`: Array of text highlights
- `suggestions`: Array of writing suggestions

#### Example
```typescript
const rules = getAllRules();
const { highlights, suggestions } = analyzeText(content, rules);
```

### calculateReadabilityMetrics
Calculates various readability metrics for the given text.

```typescript
function calculateReadabilityMetrics(text: string): WritingMetrics
```

#### Parameters
- `text`: The text content to analyze

#### Returns
WritingMetrics object containing:
- `readabilityScore`: Flesch-Kincaid Grade Level score
- `wordCount`: Total word count
- `sentenceCount`: Total sentence count
- `averageWordsPerSentence`: Average words per sentence
- `suggestions`: Array of improvement suggestions
- `criteria`: Writing criteria scores

#### Example
```typescript
const metrics = calculateReadabilityMetrics(content);
```

## Redux State Management

### Actions

#### setContent
Updates the current text content.
```typescript
function setContent(content: string): PayloadAction<string>
```

#### setMetrics
Updates the writing metrics.
```typescript
function setMetrics(metrics: WritingMetrics): PayloadAction<WritingMetrics>
```

#### setSuggestions
Updates the writing suggestions.
```typescript
function setSuggestions(suggestions: string[]): PayloadAction<string[]>
```

#### setSelectedHighlights
Updates the selected text highlights.
```typescript
function setSelectedHighlights(highlights: HighlightInfo[]): PayloadAction<HighlightInfo[]>
```

### Selectors

```typescript
const content = useSelector((state: RootState) => state.writing.content);
const metrics = useSelector((state: RootState) => state.writing.metrics);
const suggestions = useSelector((state: RootState) => state.writing.suggestions);
const selectedHighlights = useSelector((state: RootState) => state.writing.selectedHighlights);
```

## Types

### WritingMetrics
```typescript
interface WritingMetrics {
  readabilityScore: number;
  wordCount: number;
  sentenceCount: number;
  averageWordsPerSentence: number;
  suggestions: string[];
  criteria: {
    sentenceComplexity: number;
    wordVariety: number;
    styleConsistency: number;
    grammarAccuracy: number;
  };
}
```

### HighlightRule
```typescript
interface HighlightRule {
  type: string;
  pattern: RegExp | ((text: string) => Array<{ start: number; end: number }>);
  severity: 'info' | 'warning' | 'error';
  message: string;
  generateSuggestion?: boolean;
  replacement?: string | ((text: string) => string);
}
```

### HighlightInfo
```typescript
interface HighlightInfo {
  type: string;
  start: number;
  end: number;
  severity: 'info' | 'warning' | 'error';
  message: string;
}
```

### Suggestion
```typescript
interface Suggestion {
  id: string;
  type: string;
  severity: 'info' | 'warning' | 'error';
  message: string;
  replacement: string;
  context: {
    before: string;
    highlight: string;
    after: string;
  };
  position: {
    start: number;
    end: number;
  };
}
```

## Utility Functions

### getAllRules
Returns all available highlight rules.
```typescript
function getAllRules(): HighlightRule[]
```

### calculateWritingStats
Calculates detailed writing statistics.
```typescript
function calculateWritingStats(
  text: string,
  metrics: WritingMetrics
): WritingStats
```

### countSyllables
Counts syllables in text (used for readability calculations).
```typescript
function countSyllables(text: string): number
```

### calculateStyleConsistency
Calculates writing style consistency score.
```typescript
function calculateStyleConsistency(sentences: string[]): number
```

## Error Handling

All API functions may throw the following errors:

### TextAnalysisError
```typescript
class TextAnalysisError extends Error {
  constructor(message: string, public code: string) {
    super(message);
  }
}
```

Common error codes:
- `INVALID_INPUT`: Invalid text input
- `RULE_ERROR`: Error in highlight rule
- `ANALYSIS_FAILED`: Text analysis failed

### Example Error Handling
```typescript
try {
  const { highlights, suggestions } = analyzeText(content, rules);
} catch (error) {
  if (error instanceof TextAnalysisError) {
    console.error(`Analysis failed: ${error.message} (${error.code})`);
  } else {
    console.error('Unexpected error:', error);
  }
}
```

## Performance Considerations

1. **Text Analysis**
   - Large text analysis is debounced (500ms)
   - Highlight calculations are memoized
   - Pattern matching is optimized for speed

2. **State Updates**
   - Redux updates are batched
   - Component re-renders are minimized
   - Heavy computations are cached

3. **Memory Usage**
   - Large texts are processed in chunks
   - Unused highlights are cleaned up
   - Suggestions are limited to active ones
```

