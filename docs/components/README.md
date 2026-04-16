# Component Documentation

## Analysis Components

### CognitiveAnalysisView

Displays cognitive analysis results with interactive visualizations.

```typescript
import { CognitiveAnalysisView } from '../components/analysis/CognitiveAnalysisView';

<CognitiveAnalysisView />
```

#### Features
- Pattern visualization
- Bias detection
- Heuristic analysis
- Interactive filtering
- Export capabilities

#### Props
None - Uses AnalysisContext internally

### Visualization Components

#### PatternChart

Visualizes cognitive patterns with interactive elements.

```typescript
import { PatternChart } from '../components/visualization/PatternChart';

<PatternChart
  patterns={patterns}
  onPatternSelect={handleSelect}
  selectedPattern={selectedId}
/>
```

#### Props
- `patterns`: Pattern[]
- `onPatternSelect`: (id: string) => void
- `selectedPattern`: string | null

#### BiasGauge

Displays bias measurements with configurable thresholds.

```typescript
import { BiasGauge } from '../components/visualization/BiasGauge';

<BiasGauge
  value={0.75}
  threshold={0.8}
  label="Confirmation Bias"
/>
```

#### Props
- `value`: number
- `threshold`: number
- `label`: string

## Performance Considerations

- All visualization components use lazy loading
- Charts are optimized for large datasets
- Automatic data point sampling for smooth rendering 