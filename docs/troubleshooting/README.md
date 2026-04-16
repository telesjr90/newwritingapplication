# Troubleshooting Guide

## Common Issues

### Build Failures

1. Module Resolution Errors

```bash
Error: Cannot find module '@/components/...'
```

**Solution:**
- Check tsconfig.json paths
- Verify import paths
- Clear node_modules and reinstall

2. Type Errors

```bash
TS2307: Cannot find module '...' or its corresponding type declarations
```

**Solution:**
- Install missing @types packages
- Run type checking: `npm run type-check`
- Update TypeScript version

### Runtime Issues

1. Performance Problems

**Symptoms:**
- Slow initial load
- Laggy interactions
- High memory usage

**Solutions:**

```typescript
// Enable debugging
import { performance } from '../utils/performance';

performance.mark('componentStart');
// Component code
performance.mark('componentEnd');
performance.measure('componentRender', 'componentStart', 'componentEnd');
```

2. Memory Leaks

**Detection:**
```typescript
// Add to development environment
if (process.env.NODE_ENV === 'development') {
  const reportMemory = () => {
    const used = process.memoryUsage();
    console.table({
      heapTotal: `${Math.round(used.heapTotal / 1024 / 1024)} MB`,
      heapUsed: `${Math.round(used.heapUsed / 1024 / 1024)} MB`
    });
  };
  
  setInterval(reportMemory, 10000);
}
```

### API Integration Issues

1. CORS Errors

**Symptom:**
```
Access to fetch at '...' from origin '...' has been blocked by CORS policy
```

**Solution:**
- Check API CORS configuration
- Use proxy in development
- Verify request headers

2. Authentication Failures

**Debug Steps:**
1. Check token expiration
2. Verify request format
3. Monitor network requests

```typescript
// Add request logging
const api = axios.create({
  baseURL: '/api',
  timeout: 5000
});

api.interceptors.request.use(request => {
  console.log('Request:', request);
  return request;
});
```

### State Management

1. Inconsistent State

**Symptoms:**
- UI not updating
- Stale data
- Race conditions

**Debug Helper:**
```typescript
function debugState(prevState, nextState) {
  const differences = {};
  Object.keys(nextState).forEach(key => {
    if (prevState[key] !== nextState[key]) {
      differences[key] = {
        from: prevState[key],
        to: nextState[key]
      };
    }
  });
  console.log('State changes:', differences);
}
```

2. Context Issues

**Debug Steps:**
1. Add context logging
2. Check provider hierarchy
3. Verify memo usage

## Performance Optimization

### Component Optimization

1. Identify slow components:

```typescript
import { usePerformanceMonitor } from '../hooks/usePerformanceMonitor';

function SlowComponent() {
  const metrics = usePerformanceMonitor('SlowComponent');
  
  if (metrics.renderTime > 16) {
    console.warn('Slow render detected:', metrics);
  }
  
  return <div>...</div>;
}
```

2. Memory usage tracking:

```typescript
function trackMemory(component: string) {
  if (performance.memory) {
    const { usedJSHeapSize, totalJSHeapSize } = performance.memory;
    const usage = usedJSHeapSize / totalJSHeapSize;
    
    if (usage > 0.8) {
      console.warn(`High memory usage in ${component}:`, usage);
    }
  }
}
```

## Error Reporting

Configure error boundary with detailed reporting:

```typescript
class ErrorBoundary extends React.Component {
  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Component Error:', {
      error,
      component: info.componentStack,
      time: new Date().toISOString(),
      url: window.location.href
    });
  }
}
``` 