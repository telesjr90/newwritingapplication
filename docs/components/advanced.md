# Advanced Component Usage

## Custom Visualizations

### Composite Pattern Chart

```typescript
import { PatternChart } from '../components/visualization/PatternChart';
import { BiasGauge } from '../components/visualization/BiasGauge';

interface CompositeChartProps {
  patterns: Pattern[];
  biases: Bias[];
  onSelect: (id: string) => void;
}

function CompositeChart({ patterns, biases, onSelect }: CompositeChartProps) {
  const [selectedPattern, setSelectedPattern] = useState<string | null>(null);
  
  const handleSelect = (id: string) => {
    setSelectedPattern(id);
    onSelect(id);
  };
  
  return (
    <div className="grid grid-cols-2 gap-4">
      <PatternChart
        patterns={patterns}
        onPatternSelect={handleSelect}
        selectedPattern={selectedPattern}
      />
      <div className="flex flex-col gap-4">
        {biases.map(bias => (
          <BiasGauge
            key={bias.id}
            value={bias.impact}
            threshold={0.8}
            label={bias.name}
          />
        ))}
      </div>
    </div>
  );
}
```

### Interactive Timeline

```typescript
import { Timeline } from '../components/visualization/Timeline';
import { Tooltip } from '../components/common/Tooltip';

function InteractiveTimeline({ events }) {
  const [hoveredEvent, setHoveredEvent] = useState(null);
  
  return (
    <div className="relative">
      <Timeline
        events={events}
        onEventHover={setHoveredEvent}
        highlightedEvent={hoveredEvent}
      />
      {hoveredEvent && (
        <Tooltip
          content={
            <div>
              <h3>{hoveredEvent.name}</h3>
              <p>{hoveredEvent.description}</p>
              <div className="stats">
                <span>Impact: {hoveredEvent.impact}</span>
                <span>Confidence: {hoveredEvent.confidence}</span>
              </div>
            </div>
          }
        />
      )}
    </div>
  );
}
```

### Performance Optimized List

```typescript
import { VirtualizedList } from '../components/common/VirtualizedList';
import { memo } from 'react';

const PatternItem = memo(({ pattern, onSelect }) => (
  <div
    className="p-4 hover:bg-gray-50 cursor-pointer"
    onClick={() => onSelect(pattern.id)}
  >
    <h3>{pattern.name}</h3>
    <div className="flex justify-between">
      <span>Strength: {pattern.strength}</span>
      <span>Confidence: {pattern.confidence}</span>
    </div>
  </div>
));

function OptimizedPatternList({ patterns, onSelect }) {
  return (
    <VirtualizedList
      items={patterns}
      height={400}
      itemHeight={80}
      renderItem={(pattern) => (
        <PatternItem
          key={pattern.id}
          pattern={pattern}
          onSelect={onSelect}
        />
      )}
    />
  );
}
``` 