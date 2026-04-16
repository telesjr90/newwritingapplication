# Testing Guide

## Overview
The Writing Assistant uses Jest and React Testing Library for testing. Tests are organized by component and utility function, with separate test files for each module.

## Test Structure

### Unit Tests
Located in `src/__tests__/unit` directory:
- Components
- Utilities
- Redux actions and reducers
- Helper functions

### Integration Tests
Located in `src/__tests__/integration` directory:
- Component interactions
- Redux store integration
- Text analysis workflow
- Writing mode features

## Testing Components

### WritingModeContainer
```typescript
import { render, screen, fireEvent } from '@testing-library/react';
import { WritingModeContainer } from '../components/writing/WritingModeContainer';

describe('WritingModeContainer', () => {
  it('renders text editor and sidebar', () => {
    render(<WritingModeContainer />);
    expect(screen.getByRole('textbox')).toBeInTheDocument();
    expect(screen.getByTestId('writing-sidebar')).toBeInTheDocument();
  });

  it('updates content on text change', () => {
    const onContentChange = jest.fn();
    render(<WritingModeContainer onContentChange={onContentChange} />);
    const editor = screen.getByRole('textbox');
    fireEvent.input(editor, { target: { textContent: 'New content' } });
    expect(onContentChange).toHaveBeenCalledWith('New content');
  });
});
```

### TextHighlighter
```typescript
describe('TextHighlighter', () => {
  const mockHighlights = [
    { id: '1', start: 0, end: 5, type: 'info', text: 'Hello' },
  ];

  it('renders content with highlights', () => {
    render(
      <TextHighlighter
        content="Hello world"
        highlights={mockHighlights}
        onContentChange={() => {}}
      />
    );
    expect(screen.getByText('Hello')).toHaveClass('highlight', 'info');
  });

  it('triggers highlight click handler', () => {
    const onHighlightClick = jest.fn();
    render(
      <TextHighlighter
        content="Hello world"
        highlights={mockHighlights}
        onHighlightClick={onHighlightClick}
      />
    );
    fireEvent.click(screen.getByText('Hello'));
    expect(onHighlightClick).toHaveBeenCalledWith(mockHighlights[0]);
  });
});
```

## Testing Redux

### Actions
```typescript
import {
  setContent,
  setMetrics,
  setSuggestions,
} from '../store/writing/actions';

describe('Writing Actions', () => {
  it('creates SET_CONTENT action', () => {
    const content = 'Test content';
    const expectedAction = {
      type: 'SET_CONTENT',
      payload: content,
    };
    expect(setContent(content)).toEqual(expectedAction);
  });

  it('creates SET_METRICS action', () => {
    const metrics = {
      readabilityScore: 80,
      wordCount: 100,
    };
    const expectedAction = {
      type: 'SET_METRICS',
      payload: metrics,
    };
    expect(setMetrics(metrics)).toEqual(expectedAction);
  });
});
```

### Reducer
```typescript
import { writingReducer } from '../store/writing/reducer';

describe('Writing Reducer', () => {
  it('handles SET_CONTENT', () => {
    const initialState = {
      content: '',
      metrics: null,
      suggestions: [],
    };
    const action = {
      type: 'SET_CONTENT',
      payload: 'New content',
    };
    const newState = writingReducer(initialState, action);
    expect(newState.content).toBe('New content');
  });

  it('handles SET_METRICS', () => {
    const initialState = {
      content: '',
      metrics: null,
      suggestions: [],
    };
    const metrics = {
      readabilityScore: 80,
      wordCount: 100,
    };
    const action = {
      type: 'SET_METRICS',
      payload: metrics,
    };
    const newState = writingReducer(initialState, action);
    expect(newState.metrics).toEqual(metrics);
  });
});
```

## Testing Utilities

### Text Analysis
```typescript
import { analyzeText } from '../utils/textAnalysis';

describe('Text Analysis', () => {
  it('identifies long sentences', () => {
    const text = 'This is a very long sentence that exceeds the recommended length limit for clear and concise writing.';
    const rules = [{ type: 'length', maxWords: 15 }];
    const result = analyzeText(text, rules);
    expect(result.highlights).toHaveLength(1);
    expect(result.highlights[0].type).toBe('warning');
  });

  it('generates suggestions for improvements', () => {
    const text = 'The meeting was attended by John.';
    const rules = [{ type: 'passive' }];
    const result = analyzeText(text, rules);
    expect(result.suggestions).toHaveLength(1);
    expect(result.suggestions[0].replacement).toBe('John attended the meeting.');
  });
});
```

### Statistics
```typescript
import { calculateWritingStats } from '../utils/statistics';

describe('Writing Statistics', () => {
  it('calculates word count correctly', () => {
    const text = 'This is a test sentence.';
    const stats = calculateWritingStats(text);
    expect(stats.wordCount).toBe(5);
  });

  it('calculates readability metrics', () => {
    const text = 'The quick brown fox jumps over the lazy dog.';
    const stats = calculateWritingStats(text);
    expect(stats.readabilityScore).toBeGreaterThan(0);
    expect(stats.readabilityScore).toBeLessThanOrEqual(100);
  });
});
```

## Testing Hooks

### Custom Hooks
```typescript
import { renderHook, act } from '@testing-library/react-hooks';
import { useWritingAnalysis } from '../hooks/useWritingAnalysis';

describe('useWritingAnalysis', () => {
  it('analyzes text on content change', () => {
    const { result } = renderHook(() => useWritingAnalysis());
    
    act(() => {
      result.current.analyzeContent('Test content');
    });

    expect(result.current.metrics).toBeDefined();
    expect(result.current.suggestions).toBeInstanceOf(Array);
  });

  it('debounces analysis calls', () => {
    jest.useFakeTimers();
    const { result } = renderHook(() => useWritingAnalysis());
    
    act(() => {
      result.current.analyzeContent('First');
      result.current.analyzeContent('Second');
      result.current.analyzeContent('Third');
    });

    expect(result.current.metrics).toBeNull();
    
    act(() => {
      jest.runAllTimers();
    });

    expect(result.current.metrics).toBeDefined();
    jest.useRealTimers();
  });
});
```

## Test Coverage

### Running Coverage Reports
```bash
# Generate coverage report
npm test -- --coverage

# Generate and open detailed HTML report
npm test -- --coverage --coverageReporters="html"
```

### Coverage Thresholds
```json
{
  "jest": {
    "coverageThreshold": {
      "global": {
        "branches": 80,
        "functions": 80,
        "lines": 80,
        "statements": 80
      }
    }
  }
}
```

## Best Practices

1. **Test Organization**
   - Group related tests using `describe` blocks
   - Use clear test descriptions with `it` or `test`
   - Keep test files close to implementation files

2. **Test Isolation**
   - Reset state between tests
   - Mock external dependencies
   - Clean up after each test

3. **Testing Patterns**
   - Arrange-Act-Assert pattern
   - Given-When-Then structure
   - Use meaningful test data

4. **Assertions**
   - Make specific assertions
   - Test edge cases
   - Verify error handling

5. **Mocking**
   - Mock external services
   - Use Jest mock functions
   - Verify mock calls

## Continuous Integration

### GitHub Actions Workflow
```yaml
name: Tests
on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '16'
      - run: npm ci
      - run: npm test
      - run: npm test -- --coverage
      - uses: codecov/codecov-action@v2
```

## Debugging Tests

### Jest CLI Options
```bash
# Run tests in watch mode
npm test -- --watch

# Run specific test file
npm test -- path/to/test.ts

# Run tests matching pattern
npm test -- -t "pattern"

# Show detailed test output
npm test -- --verbose
```

### VS Code Launch Configuration
```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "node",
      "request": "launch",
      "name": "Debug Tests",
      "program": "${workspaceFolder}/node_modules/jest/bin/jest",
      "args": ["--runInBand"],
      "console": "integratedTerminal",
      "internalConsoleOptions": "neverOpen"
    }
  ]
}
``` 