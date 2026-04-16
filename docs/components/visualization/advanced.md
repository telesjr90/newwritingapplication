# Advanced Visualization Components

## Interactive Visualizations

### ForceGraph

A force-directed graph visualization for complex network relationships.

```typescript
import { ForceGraph } from '../components/visualization/ForceGraph';

<ForceGraph
  nodes={networkData.nodes}
  edges={networkData.edges}
  config={{
    nodeSize: node => node.weight * 5,
    nodeColor: node => node.group,
    edgeStrength: edge => edge.weight,
    simulation: {
      alpha: 0.3,
      alphaDecay: 0.02
    }
  }}
  events={{
    onNodeDrag: node => console.log('Node dragged:', node),
    onNodeClick: node => console.log('Node clicked:', node),
    onEdgeClick: edge => console.log('Edge clicked:', edge)
  }}
/>
```

#### Props
```typescript
interface ForceGraphProps {
  nodes: Array<{
    id: string;
    label: string;
    weight?: number;
    group?: string;
    [key: string]: any;
  }>;
  edges: Array<{
    source: string;
    target: string;
    weight?: number;
    [key: string]: any;
  }>;
  config?: {
    nodeSize?: number | ((node: Node) => number);
    nodeColor?: string | ((node: Node) => string);
    edgeStrength?: number | ((edge: Edge) => number);
    simulation?: ForceSimulationConfig;
  };
  events?: {
    onNodeDrag?: (node: Node) => void;
    onNodeClick?: (node: Node) => void;
    onEdgeClick?: (edge: Edge) => void;
  };
}
```

### HeatMap

Visualizes density and relationships in 2D space.

```typescript
import { HeatMap } from '../components/visualization/HeatMap';

<HeatMap
  data={[
    { x: 'Category A', y: 'Metric 1', value: 0.8 },
    { x: 'Category B', y: 'Metric 2', value: 0.4 }
  ]}
  config={{
    colorScale: ['#fff5f7', '#ff0080'],
    cellSize: { width: 60, height: 40 },
    labels: {
      x: 'Categories',
      y: 'Metrics'
    }
  }}
  interactions={{
    onClick: cell => console.log('Cell clicked:', cell),
    onHover: cell => console.log('Cell hover:', cell)
  }}
/>
```

#### Props
```typescript
interface HeatMapProps {
  data: Array<{
    x: string;
    y: string;
    value: number;
  }>;
  config?: {
    colorScale?: string[];
    cellSize?: {
      width: number;
      height: number;
    };
    labels?: {
      x?: string;
      y?: string;
    };
  };
  interactions?: {
    onClick?: (cell: HeatMapCell) => void;
    onHover?: (cell: HeatMapCell) => void;
  };
}
```

### SankeyDiagram

Visualizes flow and relationships between entities.

```typescript
import { SankeyDiagram } from '../components/visualization/SankeyDiagram';

<SankeyDiagram
  data={{
    nodes: [
      { id: 'A', label: 'Source' },
      { id: 'B', label: 'Intermediate' },
      { id: 'C', label: 'Target' }
    ],
    links: [
      { source: 'A', target: 'B', value: 5 },
      { source: 'B', target: 'C', value: 3 }
    ]
  }}
  config={{
    nodeWidth: 20,
    nodePadding: 10,
    iterations: 32
  }}
  style={{
    height: 400,
    width: '100%'
  }}
/>
```

#### Props
```typescript
interface SankeyDiagramProps {
  data: {
    nodes: Array<{
      id: string;
      label: string;
      color?: string;
    }>;
    links: Array<{
      source: string;
      target: string;
      value: number;
      color?: string;
    }>;
  };
  config?: {
    nodeWidth?: number;
    nodePadding?: number;
    iterations?: number;
    align?: 'justify' | 'left' | 'right' | 'center';
  };
  style?: React.CSSProperties;
  onNodeClick?: (node: SankeyNode) => void;
  onLinkClick?: (link: SankeyLink) => void;
}
```

## Animation Components

### TransitionGroup

Handles animated transitions for data changes.

```typescript
import { TransitionGroup } from '../components/visualization/TransitionGroup';

<TransitionGroup
  items={dataPoints}
  duration={300}
  easing="ease-in-out"
>
  {(item, phase) => (
    <animated.div
      style={{
        opacity: phase === 'enter' ? 1 : 0,
        transform: phase === 'enter' 
          ? 'translateY(0)' 
          : 'translateY(20px)'
      }}
    >
      <DataPoint data={item} />
    </animated.div>
  )}
</TransitionGroup>
```

#### Props
```typescript
interface TransitionGroupProps<T> {
  items: T[];
  duration?: number;
  easing?: string;
  children: (item: T, phase: 'enter' | 'leave') => React.ReactNode;
  onComplete?: () => void;
}
```

## Accessibility Features

### A11yChart

Base chart component with accessibility features.

```typescript
import { A11yChart } from '../components/visualization/A11yChart';

<A11yChart
  data={chartData}
  ariaLabel="Monthly trends visualization"
  role="img"
  tabIndex={0}
  keyboardNavigation={{
    enabled: true,
    increment: 1
  }}
  announcements={{
    onFocus: data => `Chart showing ${data.title}`,
    onHover: point => `Value: ${point.value} at ${point.label}`
  }}
>
  {/* Chart content */}
</A11yChart>
```

#### Props
```typescript
interface A11yChartProps {
  data: any;
  ariaLabel: string;
  role?: string;
  tabIndex?: number;
  keyboardNavigation?: {
    enabled: boolean;
    increment?: number;
  };
  announcements?: {
    onFocus?: (data: any) => string;
    onHover?: (point: any) => string;
    onSelect?: (point: any) => string;
  };
  children: React.ReactNode;
}
``` 