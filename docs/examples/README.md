# Usage Examples

## Basic Analysis

```typescript
import { analysisService } from '../services/analysisService';
import { CognitiveAnalysisView } from '../components/analysis/CognitiveAnalysisView';

function AnalysisExample() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleAnalysis = async (text: string) => {
    try {
      setLoading(true);
      const analysisResult = await analysisService.analyzeText(text);
      setResult(analysisResult);
    } catch (error) {
      setError(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <textarea onChange={e => handleAnalysis(e.target.value)} />
      {loading && <LoadingSpinner />}
      {error && <ErrorDisplay error={error} />}
      {result && <CognitiveAnalysisView />}
    </div>
  );
}
```

## Advanced Usage

### Custom Visualizations

```typescript
import { PatternChart } from '../components/visualization/PatternChart';
import { BiasGauge } from '../components/visualization/BiasGauge';

function CustomAnalysisView() {
  const { cognitiveAnalysis } = useBeliefSystem();
  const [selectedPattern, setSelectedPattern] = useState(null);

  return (
    <div className="grid grid-cols-2 gap-4">
      <PatternChart
        patterns={cognitiveAnalysis.patterns}
        onPatternSelect={setSelectedPattern}
        selectedPattern={selectedPattern}
      />
      <BiasGauge
        value={cognitiveAnalysis.biases[0]?.impact || 0}
        threshold={0.8}
        label="Primary Bias"
      />
    </div>
  );
}
```

### Performance Optimization

```typescript
import { usePerformanceMonitor } from '../hooks/usePerformanceMonitor';

function OptimizedView() {
  const metrics = usePerformanceMonitor('OptimizedView');

  // Use metrics for conditional rendering
  return metrics.renderTime > 100 ? (
    <SimplifiedView />
  ) : (
    <FullFeaturedView />
  );
}
```

### Error Handling

```typescript
import { ErrorBoundary } from '../components/error/ErrorBoundary';

function RobustAnalysisView() {
  return (
    <ErrorBoundary
      fallback={error => (
        <div className="error-container">
          <h2>Analysis Failed</h2>
          <p>{error.message}</p>
          <button onClick={() => window.location.reload()}>
            Retry
          </button>
        </div>
      )}
    >
      <CognitiveAnalysisView />
    </ErrorBoundary>
  );
}
``` 