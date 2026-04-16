# Visualization Components

## Overview
Components for visualizing analysis results using various chart types and interactive displays.

## Chart Components

### PatternChart

Visualizes cognitive and behavioral patterns using interactive network graphs.

```typescript
import { PatternChart } from '../components/visualization/PatternChart';

// Basic usage
<PatternChart 
  data={patternData}
  width={800}
  height={600}
/>

// With interactions
<PatternChart
  data={patternData}
  onNodeClick={(node) => console.log('Selected node:', node)}
  onClusterSelect={(cluster) => console.log('Selected cluster:', cluster)}
  highlightedNodes={['node-1', 'node-2']}
/>
```

#### Props
```typescript
interface PatternChartProps {
  data: {
    nodes: Array<{
      id: string;
      label: string;
      value: number;
      cluster?: string;
    }>;
    links: Array<{
      source: string;
      target: string;
      strength: number;
    }>;
  };
  width?: number;
  height?: number;
  onNodeClick?: (nodeId: string) => void;
  onClusterSelect?: (clusterId: string) => void;
  highlightedNodes?: string[];
  colorScheme?: 'default' | 'categorical' | 'sequential';
}
```

### MetricsDisplay

Displays analysis metrics with interactive gauges and sparklines.

```typescript
import { MetricsDisplay } from '../components/visualization/MetricsDisplay';

<MetricsDisplay
  metrics={[
    {
      name: 'Confidence',
      value: 0.85,
      trend: [0.82, 0.84, 0.85],
      threshold: 0.8
    },
    {
      name: 'Accuracy',
      value: 0.92,
      trend: [0.90, 0.91, 0.92],
      threshold: 0.9
    }
  ]}
  layout="grid"
/>
```

#### Props
```typescript
interface MetricsDisplayProps {
  metrics: Array<{
    name: string;
    value: number;
    trend?: number[];
    threshold?: number;
    color?: string;
  }>;
  layout?: 'grid' | 'list' | 'compact';
  showTrends?: boolean;
  onMetricClick?: (metricName: string) => void;
}
```

### TimelineChart

Visualizes temporal data with interactive timeline and events.

```typescript
import { TimelineChart } from '../components/visualization/TimelineChart';

<TimelineChart
  data={timelineData}
  range={{ start: new Date('2023-01'), end: new Date('2023-12') }}
  events={[
    { date: new Date('2023-06'), label: 'Major Event', type: 'milestone' }
  ]}
  onRangeChange={(range) => {
    console.log('New range:', range);
  }}
/>
```

#### Props
```typescript
interface TimelineChartProps {
  data: Array<{
    date: Date;
    value: number;
    category?: string;
  }>;
  range: {
    start: Date;
    end: Date;
  };
  events?: Array<{
    date: Date;
    label: string;
    type: 'milestone' | 'event' | 'alert';
  }>;
  onRangeChange?: (range: { start: Date; end: Date }) => void;
  onEventClick?: (event: TimelineEvent) => void;
}
```

## Interactive Components

### DataTable

Displays tabular data with sorting, filtering, and pagination.

```typescript
import { DataTable } from '../components/visualization/DataTable';

<DataTable
  data={analysisResults}
  columns={[
    { key: 'pattern', label: 'Pattern', sortable: true },
    { key: 'confidence', label: 'Confidence', sortable: true },
    { key: 'impact', label: 'Impact', sortable: true }
  ]}
  pagination={{
    pageSize: 10,
    currentPage: 1
  }}
  onSort={(key, direction) => {
    console.log('Sort by:', key, direction);
  }}
/>
```

#### Props
```typescript
interface DataTableProps<T> {
  data: T[];
  columns: Array<{
    key: keyof T;
    label: string;
    sortable?: boolean;
    render?: (value: T[keyof T], row: T) => React.ReactNode;
  }>;
  pagination?: {
    pageSize: number;
    currentPage: number;
  };
  onSort?: (key: keyof T, direction: 'asc' | 'desc') => void;
  onPageChange?: (page: number) => void;
}
```

## Performance Considerations

### Large Dataset Handling
```typescript
// Use windowing for large datasets
import { FixedSizeList } from 'react-window';

function VirtualizedChart({ data }) {
  return (
    <FixedSizeList
      height={400}
      width={600}
      itemCount={data.length}
      itemSize={50}
    >
      {({ index, style }) => (
        <ChartRow
          data={data[index]}
          style={style}
        />
      )}
    </FixedSizeList>
  );
}
```

### Memoization
```typescript
// Memoize expensive calculations
const MemoizedChart = memo(({ data }) => {
  const processedData = useMemo(() => 
    processChartData(data),
    [data]
  );

  return <Chart data={processedData} />;
});
```

### Progressive Loading
```typescript
function ProgressiveChart({ data }) {
  const [visibleData, setVisibleData] = useState([]);

  useEffect(() => {
    // Load data in chunks
    const chunks = chunkArray(data, 1000);
    let currentChunk = 0;

    const loadNextChunk = () => {
      if (currentChunk < chunks.length) {
        setVisibleData(prev => [...prev, ...chunks[currentChunk]]);
        currentChunk++;
        requestAnimationFrame(loadNextChunk);
      }
    };

    loadNextChunk();
  }, [data]);

  return <Chart data={visibleData} />;
}
``` 