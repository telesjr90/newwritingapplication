# Testing Documentation

## Overview

The project uses a comprehensive testing strategy including:
- Unit tests (Jest + React Testing Library)
- Integration tests
- End-to-end tests (Cypress)
- Performance testing

## Unit Testing

### Component Testing

```typescript
import { render, screen, fireEvent } from '@testing-library/react';
import { PatternChart } from '../components/visualization/PatternChart';

describe('PatternChart', () => {
  const mockPatterns = [
    { id: '1', name: 'Pattern 1', strength: 0.8 }
  ];

  it('renders patterns correctly', () => {
    render(
      <PatternChart
        patterns={mockPatterns}
        onPatternSelect={jest.fn()}
        selectedPattern={null}
      />
    );

    expect(screen.getByText('Pattern 1')).toBeInTheDocument();
  });

  it('handles pattern selection', () => {
    const mockSelect = jest.fn();
    render(
      <PatternChart
        patterns={mockPatterns}
        onPatternSelect={mockSelect}
        selectedPattern={null}
      />
    );

    fireEvent.click(screen.getByText('Pattern 1'));
    expect(mockSelect).toHaveBeenCalledWith('1');
  });
});
```

### Hook Testing

```typescript
import { renderHook, act } from '@testing-library/react-hooks';
import { usePerformanceMonitor } from '../hooks/usePerformanceMonitor';

describe('usePerformanceMonitor', () => {
  it('tracks render times', () => {
    const { result } = renderHook(() => usePerformanceMonitor('TestComponent'));

    expect(result.current.renderCount).toBe(1);
    expect(result.current.renderTime).toBeGreaterThan(0);
  });
});
```

## Integration Testing

### API Integration

```typescript
import { render, screen, waitFor } from '@testing-library/react';
import { AnalysisProvider } from '../contexts/AnalysisContext';
import { CognitiveAnalysisView } from '../components/analysis/CognitiveAnalysisView';
import { analysisService } from '../services/analysisService';

jest.mock('../services/analysisService');

describe('Cognitive Analysis Integration', () => {
  beforeEach(() => {
    (analysisService.analyzeCognitive as jest.Mock).mockResolvedValue({
      patterns: [{ id: '1', name: 'Test Pattern' }]
    });
  });

  it('performs full analysis workflow', async () => {
    render(
      <AnalysisProvider>
        <CognitiveAnalysisView />
      </AnalysisProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Test Pattern')).toBeInTheDocument();
    });
  });
});
```

## E2E Testing

### Cypress Tests

```typescript
describe('Analysis Workflow', () => {
  beforeEach(() => {
    cy.intercept('POST', '/api/analysis/cognitive', {
      fixture: 'cognitiveAnalysis.json'
    }).as('getCognitiveAnalysis');
  });

  it('completes analysis workflow', () => {
    cy.visit('/analysis');
    cy.get('[data-testid="input-text"]').type('Sample text');
    cy.get('[data-testid="analyze-button"]').click();
    
    cy.wait('@getCognitiveAnalysis');
    cy.get('[data-testid="pattern-chart"]').should('be.visible');
  });
});
```

## Performance Testing

### Metrics Collection

```typescript
import { performance } from '../utils/performance';

describe('Performance Tests', () => {
  it('renders large datasets efficiently', async () => {
    const start = performance.now();
    
    render(<PatternChart patterns={largeDataset} />);
    
    const renderTime = performance.now() - start;
    expect(renderTime).toBeLessThan(100);
  });
});
```

## Test Coverage

Run coverage reports:
```bash
npm run test:coverage
```

Coverage goals:
- Unit tests: 80%
- Integration tests: 70%
- E2E tests: Key user flows 