# Testing Visualization Components

## Overview
This guide covers testing strategies for visualization components, including unit tests, integration tests, and visual regression testing.

## Unit Testing

### Basic Component Tests

```typescript
import { render, screen, fireEvent } from '@testing-library/react';
import { PatternChart } from '../components/visualization/PatternChart';

describe('PatternChart', () => {
  const mockData = {
    nodes: [
      { id: '1', label: 'Pattern A', weight: 0.8 },
      { id: '2', label: 'Pattern B', weight: 0.6 }
    ],
    edges: [
      { source: '1', target: '2', weight: 0.5 }
    ]
  };

  it('renders chart with data', () => {
    render(<PatternChart data={mockData} />);
    expect(screen.getByTestId('pattern-chart')).toBeInTheDocument();
  });

  it('handles node selection', () => {
    const onSelect = jest.fn();
    render(<PatternChart data={mockData} onNodeSelect={onSelect} />);
    
    fireEvent.click(screen.getByText('Pattern A'));
    expect(onSelect).toHaveBeenCalledWith('1');
  });
});
```

### Testing Chart.js Components

```typescript
// Mock Chart.js to avoid canvas issues
jest.mock('chart.js', () => ({
  Chart: jest.fn(),
  registerables: [],
  register: jest.fn()
}));

describe('TrendChart', () => {
  it('configures chart options correctly', () => {
    const { container } = render(
      <TrendChart 
        data={mockTrendData}
        options={{ responsive: true }} 
      />
    );
    
    const canvas = container.querySelector('canvas');
    expect(canvas).toHaveAttribute('data-testid', 'trend-chart');
  });
});
```

## Integration Testing

### Testing Component Interactions

```typescript
describe('Visualization Integration', () => {
  it('updates related components on selection', async () => {
    render(
      <>
        <PatternChart data={mockData} />
        <PatternDetails />
      </>
    );

    // Select pattern
    fireEvent.click(screen.getByText('Pattern A'));

    // Verify details update
    await waitFor(() => {
      expect(screen.getByTestId('pattern-details'))
        .toHaveTextContent('Pattern A');
    });
  });
});
```

## Visual Regression Testing

### Using Jest Image Snapshot

```typescript
import { toMatchImageSnapshot } from 'jest-image-snapshot';
expect.extend({ toMatchImageSnapshot });

describe('Visual Regression', () => {
  it('matches chart snapshot', async () => {
    const { container } = render(<PatternChart data={mockData} />);
    
    // Wait for animations
    await new Promise(r => setTimeout(r, 1000));
    
    const image = await takeSnapshot(container);
    expect(image).toMatchImageSnapshot();
  });
});
```

### Testing Responsive Behavior

```typescript
describe('Responsive Visualization', () => {
  it('adapts to different screen sizes', async () => {
    const { container, rerender } = render(
      <PatternChart data={mockData} width={800} />
    );

    // Test desktop layout
    expect(container).toMatchSnapshot();

    // Test mobile layout
    rerender(<PatternChart data={mockData} width={375} />);
    expect(container).toMatchSnapshot();
  });
});
```

## Performance Testing

### Testing Render Performance

```typescript
describe('Performance', () => {
  it('renders large datasets efficiently', () => {
    const start = performance.now();
    
    render(<PatternChart data={largeDataset} />);
    
    const duration = performance.now() - start;
    expect(duration).toBeLessThan(100); // 100ms threshold
  });

  it('maintains FPS during interactions', async () => {
    const { container } = render(<PatternChart data={mockData} />);
    
    // Monitor frame rate during interaction
    const fps = await measureFPS(() => {
      fireEvent.mouseMove(container, { clientX: 100, clientY: 100 });
    });
    
    expect(fps).toBeGreaterThan(30);
  });
});
```

## Accessibility Testing

### Testing ARIA Attributes

```typescript
describe('Accessibility', () => {
  it('provides correct ARIA attributes', () => {
    render(<PatternChart data={mockData} />);
    
    const chart = screen.getByRole('img', { name: /pattern visualization/i });
    expect(chart).toHaveAttribute('aria-label');
    expect(chart).toHaveAttribute('tabIndex', '0');
  });

  it('supports keyboard navigation', () => {
    render(<PatternChart data={mockData} />);
    
    const chart = screen.getByRole('img');
    chart.focus();
    
    fireEvent.keyDown(chart, { key: 'ArrowRight' });
    expect(screen.getByText('Pattern A')).toHaveAttribute('aria-selected', 'true');
  });
});
```

## Test Utilities

### Custom Test Helpers

```typescript
// helpers/testUtils.ts
export const createMockChartData = (nodeCount: number) => {
  const nodes = Array.from({ length: nodeCount }, (_, i) => ({
    id: String(i),
    label: `Pattern ${i}`,
    weight: Math.random()
  }));

  const edges = nodes.slice(1).map(node => ({
    source: String(Number(node.id) - 1),
    target: node.id,
    weight: Math.random()
  }));

  return { nodes, edges };
};

export const measureFPS = async (action: () => void): Promise<number> => {
  let frames = 0;
  const start = performance.now();
  
  const countFrame = () => {
    frames++;
    requestAnimationFrame(countFrame);
  };
  
  requestAnimationFrame(countFrame);
  await action();
  await new Promise(r => setTimeout(r, 1000));
  
  const duration = (performance.now() - start) / 1000;
  return frames / duration;
};
``` 