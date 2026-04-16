# Integrating Narrative Analysis Features

This guide explains how to integrate the narrative analysis features into your application. The narrative analysis system provides comprehensive tools for analyzing story structure, character development, themes, and narrative consistency.

## Prerequisites

- React 18.2.0 or higher
- Redux Toolkit for state management
- TypeScript 5.3.0 or higher
- A machine learning model implementing the `NarrativeMlModel` interface

## Installation

1. Install required dependencies:
```bash
npm install @reduxjs/toolkit react-redux
```

2. Import the narrative analysis components and services:
```typescript
import { NarrativeAnalysis } from './components/analysis/NarrativeAnalysis';
import { NarrativeAnalyzer } from './services/NarrativeAnalyzer';
import { useNarrativeAnalysis } from './hooks/useNarrativeAnalysis';
```

## Setting Up Redux Store

1. Add the analysis slice to your Redux store:

```typescript
// store/index.ts
import { configureStore } from '@reduxjs/toolkit';
import { analysisReducer } from './analysis/slice';

export const store = configureStore({
  reducer: {
    analysis: analysisReducer,
    // ... other reducers
  }
});
```

2. Configure the analysis slice:

```typescript
// store/analysis/slice.ts
import { createSlice } from '@reduxjs/toolkit';
import {
  StoryPoint,
  CharacterJourney,
  Throughline,
  Theme,
  ConsistencyIssue
} from '../../types/narrative-analysis';

interface AnalysisState {
  storyPoints: StoryPoint[];
  characterJourneys: CharacterJourney[];
  throughlines: Throughline[];
  themes: Theme[];
  consistency: ConsistencyIssue[];
  narrativeAnalysisStatus: 'idle' | 'loading' | 'success' | 'error';
  narrativeAnalysisError: string | null;
}

const initialState: AnalysisState = {
  storyPoints: [],
  characterJourneys: [],
  throughlines: [],
  themes: [],
  consistency: [],
  narrativeAnalysisStatus: 'idle',
  narrativeAnalysisError: null
};

export const analysisSlice = createSlice({
  name: 'analysis',
  initialState,
  reducers: {
    // ... reducer actions
  }
});
```

## Initializing the NarrativeAnalyzer

1. Create an instance of your ML model:

```typescript
// services/ml-model.ts
import { NarrativeMlModel } from '../types/narrative-analysis';

export class YourMlModel implements NarrativeMlModel {
  // Implement the required methods
}

export const mlModel = new YourMlModel();
```

2. Initialize the NarrativeAnalyzer:

```typescript
// services/analyzer.ts
import { NarrativeAnalyzer } from './NarrativeAnalyzer';
import { mlModel } from './ml-model';

export const analyzer = new NarrativeAnalyzer(mlModel);
```

## Basic Integration

1. Add the NarrativeAnalysis component to your application:

```typescript
// components/YourComponent.tsx
import React from 'react';
import { NarrativeAnalysis } from './analysis/NarrativeAnalysis';

export const YourComponent: React.FC = () => {
  const [text, setText] = useState('');

  return (
    <div>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Enter your story text..."
      />
      <NarrativeAnalysis
        text={text}
        onClose={() => {/* handle close */}}
      />
    </div>
  );
};
```

2. Use the useNarrativeAnalysis hook for custom analysis:

```typescript
// components/CustomAnalysis.tsx
import React, { useEffect } from 'react';
import { useNarrativeAnalysis } from '../hooks/useNarrativeAnalysis';

export const CustomAnalysis: React.FC<{ text: string }> = ({ text }) => {
  const {
    storyPoints,
    characterJourneys,
    throughlines,
    themes,
    consistency,
    status,
    error,
    analyzeNarrative
  } = useNarrativeAnalysis();

  useEffect(() => {
    if (text) {
      analyzeNarrative(text, {
        includeCharacterJourneys: true,
        includeThroughlines: true,
        includeThemes: true,
        checkConsistency: true
      });
    }
  }, [text]);

  if (status === 'loading') {
    return <div>Analyzing...</div>;
  }

  if (status === 'error') {
    return <div>Error: {error}</div>;
  }

  return (
    <div>
      {/* Render analysis results */}
    </div>
  );
};
```

## Advanced Integration

### Custom Story Point Analysis

```typescript
const StoryPointAnalysis: React.FC<{ text: string }> = ({ text }) => {
  const { extractStoryPoints, storyPoints, status } = useNarrativeAnalysis();

  useEffect(() => {
    extractStoryPoints(text, {
      minConfidence: 0.8,
      maxStoryPoints: 10
    });
  }, [text]);

  return (
    <div>
      {storyPoints.map(point => (
        <div key={point.id}>
          <h3>{point.type}</h3>
          <p>{point.text}</p>
          <div>Confidence: {Math.round(point.confidence * 100)}%</div>
        </div>
      ))}
    </div>
  );
};
```

### Character Journey Tracking

```typescript
const CharacterJourneyTracker: React.FC<{
  text: string;
  characterIds: string[];
}> = ({ text, characterIds }) => {
  const { analyzeCharacterJourneys, characterJourneys } = useNarrativeAnalysis();

  useEffect(() => {
    analyzeCharacterJourneys(text, characterIds);
  }, [text, characterIds]);

  return (
    <div>
      {characterJourneys.map(journey => (
        <div key={journey.characterId}>
          <h3>{journey.characterName}</h3>
          <div className="timeline">
            {journey.states.map((state, index) => (
              <div
                key={index}
                style={{
                  left: `${(state.timestamp / journey.duration) * 100}%`
                }}
              >
                {state.type}: {state.text}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};
```

### Theme Analysis

```typescript
const ThemeAnalysis: React.FC<{ text: string }> = ({ text }) => {
  const { extractThemes, themes } = useNarrativeAnalysis();

  useEffect(() => {
    extractThemes(text, { minConfidence: 0.7 });
  }, [text]);

  return (
    <div>
      {themes.map(theme => (
        <div key={theme.id}>
          <h3>{theme.name}</h3>
          <p>{theme.description}</p>
          <h4>Occurrences:</h4>
          <ul>
            {theme.occurrences.map((occurrence, index) => (
              <li key={index}>
                {occurrence.text}
                <span>
                  ({Math.round(occurrence.strength * 100)}%)
                </span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
};
```

### Consistency Checking

```typescript
const ConsistencyChecker: React.FC<{ text: string }> = ({ text }) => {
  const {
    checkConsistency,
    consistency,
    storyPoints,
    characterJourneys,
    throughlines
  } = useNarrativeAnalysis();

  useEffect(() => {
    checkConsistency(text, {
      storyPoints,
      characterJourneys,
      throughlines
    });
  }, [text, storyPoints, characterJourneys, throughlines]);

  return (
    <div>
      {consistency.map(issue => (
        <div
          key={issue.id}
          className={`issue ${
            issue.severity > 0.7 ? 'high' :
            issue.severity > 0.4 ? 'medium' : 'low'
          }`}
        >
          <h3>{issue.description}</h3>
          <div>Severity: {Math.round(issue.severity * 100)}%</div>
          <div>
            <h4>Suggestions:</h4>
            <ul>
              {issue.suggestions.map((suggestion, index) => (
                <li key={index}>{suggestion}</li>
              ))}
            </ul>
          </div>
        </div>
      ))}
    </div>
  );
};
```

## Styling

1. Import the default styles:

```typescript
import './components/analysis/NarrativeAnalysis.css';
import './components/analysis/NarrativeNode.css';
```

2. Customize the appearance by overriding CSS variables:

```css
:root {
  --background-color: #ffffff;
  --surface-color: #f5f5f5;
  --surface-color-alt: #e0e0e0;
  --text-color: #333333;
  --text-color-secondary: #666666;
  --primary-color: #1976d2;
  --primary-color-light: #bbdefb;
  /* ... other variables */
}
```

## Error Handling

```typescript
const AnalysisWrapper: React.FC<{ text: string }> = ({ text }) => {
  const { analyzeNarrative, status, error } = useNarrativeAnalysis();
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const analyze = async () => {
      try {
        await analyzeNarrative(text);
      } catch (error) {
        if (retryCount < 3) {
          setTimeout(() => {
            setRetryCount(count => count + 1);
          }, 1000 * Math.pow(2, retryCount));
        }
      }
    };

    analyze();
  }, [text, retryCount]);

  if (status === 'error') {
    return (
      <div className="error">
        <h3>Analysis Failed</h3>
        <p>{error}</p>
        {retryCount < 3 && (
          <button onClick={() => setRetryCount(count => count + 1)}>
            Retry Analysis
          </button>
        )}
      </div>
    );
  }

  return <NarrativeAnalysis text={text} />;
};
```

## Performance Optimization

1. Memoize expensive computations:

```typescript
const MemoizedAnalysis: React.FC<{ text: string }> = React.memo(
  ({ text }) => <NarrativeAnalysis text={text} />,
  (prev, next) => prev.text === next.text
);
```

2. Use pagination for large datasets:

```typescript
const PaginatedStoryPoints: React.FC = () => {
  const { storyPoints } = useNarrativeAnalysis();
  const [page, setPage] = useState(0);
  const itemsPerPage = 10;

  const paginatedPoints = useMemo(() => {
    const start = page * itemsPerPage;
    return storyPoints.slice(start, start + itemsPerPage);
  }, [storyPoints, page]);

  return (
    <div>
      {paginatedPoints.map(point => (
        <NarrativeNode key={point.id} data={point} />
      ))}
      <Pagination
        total={storyPoints.length}
        itemsPerPage={itemsPerPage}
        currentPage={page}
        onPageChange={setPage}
      />
    </div>
  );
};
```

## Testing

1. Create test utilities:

```typescript
// test-utils.ts
import { render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { analysisReducer } from '../store/analysis/slice';

export const renderWithRedux = (
  ui: React.ReactElement,
  initialState = {}
) => {
  const store = configureStore({
    reducer: {
      analysis: analysisReducer
    },
    preloadedState: {
      analysis: {
        storyPoints: [],
        characterJourneys: [],
        throughlines: [],
        themes: [],
        consistency: [],
        narrativeAnalysisStatus: 'idle',
        narrativeAnalysisError: null,
        ...initialState
      }
    }
  });

  return {
    ...render(
      <Provider store={store}>
        {ui}
      </Provider>
    ),
    store
  };
};
```

2. Write component tests:

```typescript
// YourComponent.test.tsx
import { screen, fireEvent } from '@testing-library/react';
import { renderWithRedux } from './test-utils';
import { YourComponent } from './YourComponent';

describe('YourComponent', () => {
  it('analyzes text when submitted', async () => {
    const { store } = renderWithRedux(<YourComponent />);

    fireEvent.change(
      screen.getByPlaceholderText('Enter your story text...'),
      { target: { value: 'Test story' } }
    );

    await screen.findByText('Analyzing...');
    expect(store.getState().analysis.narrativeAnalysisStatus).toBe('loading');
  });
});
```

## Troubleshooting

Common issues and solutions:

1. **Analysis not starting:**
   - Check if the text is non-empty
   - Verify Redux store configuration
   - Check ML model initialization

2. **Performance issues:**
   - Implement pagination for large datasets
   - Memoize expensive computations
   - Use chunked processing for long texts

3. **State updates not reflecting:**
   - Verify Redux action dispatches
   - Check component re-render conditions
   - Validate selector dependencies

4. **ML model errors:**
   - Implement proper error boundaries
   - Add retry logic for transient failures
   - Validate input text format

## Best Practices

1. **State Management:**
   - Use selectors for accessing state
   - Implement proper error handling
   - Handle loading states appropriately

2. **Performance:**
   - Memoize expensive computations
   - Implement pagination
   - Use chunked processing

3. **Testing:**
   - Write comprehensive tests
   - Use proper test utilities
   - Mock external dependencies

4. **Error Handling:**
   - Implement retry logic
   - Show user-friendly error messages
   - Log errors for debugging

## Support

For issues and questions:
1. Check the troubleshooting guide
2. Review the API documentation
3. Submit an issue with:
   - Code example
   - Error messages
   - Steps to reproduce 