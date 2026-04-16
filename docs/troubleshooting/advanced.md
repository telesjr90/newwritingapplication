# Advanced Troubleshooting

## React Performance Issues

### Component Re-rendering

**Problem:** Excessive re-renders causing performance issues

**Detection:**
```typescript
import { useWhyDidYouUpdate } from '../hooks/useWhyDidYouUpdate';

function ProblemComponent(props) {
  useWhyDidYouUpdate('ProblemComponent', props);
  return <div>...</div>;
}
```

**Solution:**
```typescript
import { useMemo, useCallback } from 'react';

function OptimizedComponent({ data, onAction }) {
  const memoizedData = useMemo(() => 
    processData(data),
    [data]
  );

  const handleAction = useCallback((id) => 
    onAction(id),
    [onAction]
  );

  return <div>...</div>;
}
```

### Context Performance

**Problem:** Context updates causing full tree re-renders

**Detection:**
```typescript
import { createContext, useContext, useMemo } from 'react';

// Split context into smaller pieces
const DataContext = createContext(null);
const ActionsContext = createContext(null);

function DataProvider({ children, data }) {
  // Log re-renders
  console.log('DataProvider render:', data);
  
  const value = useMemo(() => data, [data]);
  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
}
```

### Memory Leaks

**Problem:** Components not cleaning up resources

**Detection:**
```typescript
function useMemoryLeak() {
  useEffect(() => {
    const startHeap = performance.memory?.usedJSHeapSize;
    
    return () => {
      const endHeap = performance.memory?.usedJSHeapSize;
      const diff = endHeap - startHeap;
      
      if (diff > 1000000) { // 1MB
        console.warn('Potential memory leak:', {
          component: 'ComponentName',
          heapDiff: `${Math.round(diff / 1024 / 1024)}MB`
        });
      }
    };
  }, []);
}
```

## Network Issues

### WebSocket Debugging

**Problem:** WebSocket connections failing or disconnecting

**Solution:**
```typescript
class WebSocketDebugger {
  constructor(url: string) {
    this.ws = new WebSocket(url);
    this.setupDebugListeners();
  }

  private setupDebugListeners() {
    this.ws.addEventListener('open', () => {
      console.log('WS Connected:', {
        url: this.ws.url,
        protocol: this.ws.protocol,
        readyState: this.ws.readyState
      });
    });

    this.ws.addEventListener('close', (event) => {
      console.warn('WS Closed:', {
        code: event.code,
        reason: event.reason,
        wasClean: event.wasClean
      });
    });

    this.ws.addEventListener('error', (error) => {
      console.error('WS Error:', {
        error,
        readyState: this.ws.readyState
      });
    });
  }
}
```

### API Rate Limiting

**Problem:** Hitting API rate limits

**Solution:**
```typescript
class RateLimitHandler {
  private queue: Array<() => Promise<any>> = [];
  private processing = false;
  private rateLimitDelay = 1000; // 1 second

  async add<T>(request: () => Promise<T>): Promise<T> {
    return new Promise((resolve, reject) => {
      this.queue.push(async () => {
        try {
          const result = await request();
          resolve(result);
        } catch (error) {
          if (error.status === 429) { // Too Many Requests
            this.rateLimitDelay *= 2; // Exponential backoff
            console.warn('Rate limit hit, increasing delay:', this.rateLimitDelay);
          }
          reject(error);
        }
      });
      
      if (!this.processing) {
        this.processQueue();
      }
    });
  }

  private async processQueue() {
    this.processing = true;
    
    while (this.queue.length > 0) {
      const request = this.queue.shift();
      await request();
      await new Promise(resolve => setTimeout(resolve, this.rateLimitDelay));
    }
    
    this.processing = false;
  }
}
```

## State Management Issues

### Redux DevTools Integration

```typescript
import { composeWithDevTools } from 'redux-devtools-extension';

const composeEnhancers = composeWithDevTools({
  trace: true,
  traceLimit: 25,
  actionsBlacklist: ['FREQUENT_ACTION']
});

const store = createStore(
  rootReducer,
  composeEnhancers(applyMiddleware(...middleware))
);
```

### Async State Debugging

```typescript
const asyncDebugMiddleware = store => next => action => {
  if (action.type.endsWith('_REQUEST')) {
    const startTime = performance.now();
    console.group(`Async Action: ${action.type}`);
    console.log('Payload:', action.payload);
    
    const result = next(action);
    
    const endTime = performance.now();
    console.log('Duration:', endTime - startTime);
    console.groupEnd();
    
    return result;
  }
  return next(action);
};
```

## Testing Issues

### Jest Timer Mocking

```typescript
describe('Timer Tests', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('handles delayed operations', () => {
    const callback = jest.fn();
    
    // Start timer
    const timer = setTimeout(callback, 1000);
    
    // Fast-forward timers
    jest.advanceTimersByTime(1000);
    
    expect(callback).toHaveBeenCalled();
  });
});
```

### React Testing Library Debug

```typescript
import { screen, prettyDOM } from '@testing-library/react';

test('debugging render issues', () => {
  const { container } = render(<MyComponent />);
  
  // Log the entire rendered tree
  console.log(prettyDOM(container));
  
  // Log specific element
  const element = screen.getByRole('button');
  console.log(prettyDOM(element));
});
``` 