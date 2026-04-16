# Text Analysis System Documentation

## Overview
The text analysis system is a core component of the writing assistant that provides detailed analysis of text content. It includes structure analysis, vocabulary analysis, character detection, relationship analysis, and trait analysis. The system is designed to be efficient through the use of caching and worker threads.

## Components

### 1. Analysis Types
The system supports the following analysis types:
- `structure`: Analyzes sentence and paragraph structure
- `vocabulary`: Analyzes word usage and complexity
- `character`: Detects and analyzes characters in the text
- `relationship`: Analyzes relationships between characters
- `trait`: Analyzes character traits and attributes

### 2. Caching System
The analysis results are cached to improve performance:
- Results are stored in SQLite database
- Cache entries include hash, type, data, and timestamp
- Automatic cache cleanup for expired entries
- Size-based cache trimming

### 3. Worker Architecture
Analysis is performed in worker threads to prevent blocking:
- Each analysis type runs in a separate worker
- Results are communicated via worker messages
- Error handling and recovery mechanisms

## Implementation Details

### Text Analysis Worker
```typescript
// Worker message format
interface AnalysisTask {
  text: string;
  type: AnalysisType;
  options?: Record<string, any>;
}

// Analysis process
1. Check cache for existing results
2. If not cached, perform analysis
3. Cache results
4. Return results to main thread
```

### Analysis Methods

#### Structure Analysis
- Sentence count and length
- Paragraph count and length
- Word count
- Average lengths and distributions

#### Vocabulary Analysis
- Unique word count
- Word frequency analysis
- Complex word detection
- Readability scoring

#### Character Detection
- Name pattern recognition
- Mention tracking
- Character significance calculation
- Main/supporting character classification

#### Relationship Analysis
- Character co-occurrence analysis
- Relationship type detection
- Interaction strength calculation
- Relationship graph construction

#### Trait Analysis
- Context-based trait detection
- Evidence collection
- Confidence scoring
- Trait categorization

## Usage

### Basic Usage
```typescript
const worker = new Worker('textAnalyzer.worker.ts');
worker.postMessage({
  text: 'Text to analyze',
  type: 'structure'
});

worker.on('message', (result) => {
  if (result.success) {
    // Handle analysis result
  } else {
    // Handle error
  }
});
```

### With Caching
```typescript
// Results are automatically cached
const result = await analyze('structure');

// Subsequent analyses of the same text will use cache
const cachedResult = await analyze('structure');
```

## Performance Considerations

### Caching Strategy
- Cache timeout: 24 hours
- Maximum cache size: 100MB
- Automatic cleanup of expired entries
- LRU-based cache trimming

### Worker Thread Management
- One worker per analysis type
- Worker pool for parallel processing
- Resource usage monitoring
- Graceful error handling

## Error Handling

### Types of Errors
1. Invalid analysis type
2. Empty or invalid text
3. Worker thread errors
4. Cache access errors

### Error Recovery
- Automatic worker restart
- Cache cleanup on error
- Fallback to non-cached analysis
- Detailed error logging

## Testing

### Integration Tests
- Test all analysis types
- Cache functionality verification
- Error handling scenarios
- Performance benchmarks

### Test Data
- Use `test-data/prologue.txt` for testing
- Covers various analysis scenarios
- Includes edge cases
- Performance profiling

## Maintenance

### Cache Maintenance
- Regular cache cleanup
- Size monitoring
- Performance optimization
- Error log analysis

### Worker Maintenance
- Resource usage monitoring
- Error rate tracking
- Performance optimization
- Regular updates

## Future Improvements

### Planned Enhancements
1. Advanced character detection
2. Sentiment analysis integration
3. Machine learning models
4. Performance optimizations

### Optimization Opportunities
1. Cache strategy refinement
2. Worker pool optimization
3. Analysis algorithm improvements
4. Memory usage optimization 