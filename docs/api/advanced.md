# Advanced API Usage

## Batch Processing

```typescript
import { analysisService } from '../services/analysisService';

async function batchAnalyze(texts: string[]) {
  const results = await Promise.all(
    texts.map(text => analysisService.analyzeText(text))
  );
  return results;
}
```

## Custom Analysis Options

```typescript
interface CustomAnalysisOptions extends ImpactAnalysisOptions {
  sensitivity?: number;
  contextWindow?: number;
  maxPatterns?: number;
  confidenceThreshold?: number;
}

const result = await analysisService.analyzeText(text, {
  sensitivity: 0.8,
  contextWindow: 100,
  maxPatterns: 5,
  confidenceThreshold: 0.7,
  includeMetrics: true
});
```

## Streaming Analysis

```typescript
import { createAnalysisStream } from '../services/analysisService';

const stream = createAnalysisStream({
  batchSize: 1000,
  interval: 100
});

stream.on('data', (chunk) => {
  console.log('Analyzed chunk:', chunk);
});

stream.on('end', () => {
  console.log('Analysis complete');
});

stream.write(text);
stream.end();
```

## Error Handling Strategies

```typescript
class AnalysisError extends Error {
  constructor(
    message: string,
    public code: string,
    public retryable: boolean
  ) {
    super(message);
  }
}

async function robustAnalysis(text: string, maxRetries = 3) {
  let attempts = 0;
  
  while (attempts < maxRetries) {
    try {
      return await analysisService.analyzeText(text);
    } catch (error) {
      if (error instanceof AnalysisError && error.retryable) {
        attempts++;
        await new Promise(resolve => setTimeout(resolve, 1000 * attempts));
        continue;
      }
      throw error;
    }
  }
  
  throw new Error('Max retries exceeded');
}
``` 