# Analysis API

## Overview

The Analysis API provides advanced character analysis capabilities using natural language processing and the Dramatica theory of story. It includes character detection, relationship analysis, and narrative role identification.

## Core Components

### DramaticaAnalyzer

The main entry point for character analysis:

```typescript
interface AnalysisOptions {
  confidenceThreshold?: number;
  relationshipThreshold?: number;
  includeDialogue?: boolean;
  includeSentiment?: boolean;
  maxCharacters?: number;
}

class DramaticaAnalyzer {
  constructor(options?: AnalysisOptions);
  
  async analyze(text: string): Promise<DramaticaAnalysis>;
  async analyzeIncremental(text: string, previousAnalysis: DramaticaAnalysis): Promise<DramaticaAnalysis>;
  async exportAnalysis(format: 'json' | 'csv'): Promise<string>;
}
```

### Character Detection

```typescript
interface CharacterDetectionResult {
  characters: DetectedCharacter[];
  confidence: number;
  metadata: {
    processingTime: number;
    textLength: number;
    characterCount: number;
  };
}

interface DetectedCharacter {
  id: string;
  name: string;
  mentions: Mention[];
  confidence: number;
  archetype?: string;
  traits: CharacterTrait[];
}

class CharacterDetector {
  async detect(text: string): Promise<CharacterDetectionResult>;
  async validateCharacter(character: DetectedCharacter): Promise<ValidationResult>;
  async mergeCharacters(characters: DetectedCharacter[]): Promise<DetectedCharacter>;
}
```

### Relationship Analysis

```typescript
interface RelationshipAnalysisResult {
  relationships: AnalyzedRelationship[];
  graph: RelationshipGraph;
  metrics: RelationshipMetrics;
}

interface AnalyzedRelationship {
  sourceId: string;
  targetId: string;
  type: RelationshipType;
  strength: number;
  sentiment: number;
  interactions: Interaction[];
}

class RelationshipAnalyzer {
  async analyzeRelationships(characters: DetectedCharacter[]): Promise<RelationshipAnalysisResult>;
  async findStrongestRelationships(character: DetectedCharacter): Promise<AnalyzedRelationship[]>;
  async calculateNetworkMetrics(): Promise<NetworkMetrics>;
}
```

## Usage Examples

### Basic Character Analysis

```typescript
import { DramaticaAnalyzer } from '@character-analysis/core';

const analyzer = new DramaticaAnalyzer({
  confidenceThreshold: 0.7,
  includeDialogue: true,
});

const text = `Your story text here...`;
const analysis = await analyzer.analyze(text);

console.log('Characters found:', analysis.characters.length);
console.log('Relationships detected:', analysis.relationships.length);
```

### Incremental Analysis

```typescript
// Initial analysis
const initialAnalysis = await analyzer.analyze(chapter1);

// Add more content later
const updatedAnalysis = await analyzer.analyzeIncremental(chapter2, initialAnalysis);
```

### Custom Character Detection

```typescript
import { CharacterDetector } from '@character-analysis/core';

const detector = new CharacterDetector();

// Detect characters with custom options
const result = await detector.detect(text, {
  includeMinorCharacters: true,
  minMentions: 3,
  contextWindow: 100,
});

// Validate and merge similar characters
const validatedCharacters = await Promise.all(
  result.characters.map(char => detector.validateCharacter(char))
);

const mergedCharacter = await detector.mergeCharacters([char1, char2]);
```

### Relationship Analysis

```typescript
import { RelationshipAnalyzer } from '@character-analysis/core';

const relationshipAnalyzer = new RelationshipAnalyzer();

// Analyze relationships between characters
const relationships = await relationshipAnalyzer.analyzeRelationships(characters);

// Find strongest relationships for a character
const strongestRelations = await relationshipAnalyzer.findStrongestRelationships(mainCharacter);

// Calculate network metrics
const metrics = await relationshipAnalyzer.calculateNetworkMetrics();
```

## Events and Progress Tracking

```typescript
analyzer.on('progress', (progress: AnalysisProgress) => {
  console.log(`Analysis progress: ${progress.percentage}%`);
  console.log(`Current stage: ${progress.stage}`);
});

analyzer.on('characterDetected', (character: DetectedCharacter) => {
  console.log(`New character detected: ${character.name}`);
});
```

## Performance Optimization

### Batch Processing

```typescript
const batchAnalyzer = new BatchAnalyzer();
await batchAnalyzer.addToQueue([text1, text2, text3]);
const results = await batchAnalyzer.processQueue();
```

### Worker Threads

```typescript
const threadedAnalyzer = new ThreadedAnalyzer({
  maxWorkers: 4,
  timeoutMs: 30000,
});

const results = await threadedAnalyzer.analyzeParallel(texts);
```

## Error Handling

```typescript
try {
  const analysis = await analyzer.analyze(text);
} catch (error) {
  if (error instanceof CharacterDetectionError) {
    // Handle character detection errors
  } else if (error instanceof RelationshipAnalysisError) {
    // Handle relationship analysis errors
  } else if (error instanceof ValidationError) {
    // Handle validation errors
  }
}
```

## Best Practices

1. **Text Preprocessing**
   - Clean and normalize text before analysis
   - Handle special characters and formatting
   - Split long texts into manageable chunks

2. **Performance**
   - Use batch processing for multiple texts
   - Enable worker threads for parallel processing
   - Cache results when appropriate

3. **Validation**
   - Validate character names and references
   - Check relationship consistency
   - Handle ambiguous cases carefully

4. **Resource Management**
   - Monitor memory usage
   - Implement timeouts for long operations
   - Clean up resources properly 