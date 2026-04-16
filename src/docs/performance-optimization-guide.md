# Performance Optimization Guide

## Overview
This guide provides detailed information about the performance optimization features implemented in the Belief Analysis System, including caching strategies, batch processing, and lazy loading.

## Caching System

### Overview
The caching system uses Redis for fast, in-memory data storage with configurable TTL and automatic cleanup.

### Configuration
```typescript
const cacheConfig = {
  host: 'localhost',
  port: 6379,
  password: '<your-password>',
  ttl: 3600, // 1 hour default TTL
  prefix: 'app' // Key prefix for namespace isolation
};

const cacheManager = new CacheManager(cacheConfig);
```

### Best Practices
1. **Key Management**
   ```typescript
   // Use structured key names
   const userKey = `user:${userId}`;
   const settingsKey = `settings:${userId}`;
   
   // Set appropriate TTL for different types of data
   await cacheManager.set(userKey, userData, 3600); // 1 hour
   await cacheManager.set(settingsKey, settings, 86400); // 1 day
   ```

2. **Batch Operations**
   ```typescript
   // Use batch operations for multiple items
   const keys = users.map(u => `user:${u.id}`);
   const cachedUsers = await cacheManager.getMultiple(keys);
   
   // Set multiple items efficiently
   await cacheManager.setMultiple(
     users.map(u => ({
       key: `user:${u.id}`,
       value: u,
       ttl: 3600
     }))
   );
   ```

3. **Cache Invalidation**
   ```typescript
   // Clear specific keys
   await cacheManager.delete(`user:${userId}`);
   
   // Clear all keys with prefix
   await cacheManager.clear();
   ```

## Batch Processing

### Overview
The batch processing system handles large datasets efficiently with configurable concurrency, retry logic, and progress tracking.

### Configuration
```typescript
const batchConfig = {
  batchSize: 100, // Items per batch
  concurrency: 5, // Concurrent batches
  retryAttempts: 3, // Retry failed items
  retryDelay: 1000, // Delay between retries
  timeout: 30000 // Operation timeout
};

const batchProcessor = new BatchProcessor(processItem, batchConfig);
```

### Best Practices
1. **Batch Size Optimization**
   ```typescript
   // Adjust batch size based on item complexity
   const batchProcessor = new BatchProcessor(processItem, {
     batchSize: isComplexOperation ? 50 : 200
   });
   ```

2. **Progress Monitoring**
   ```typescript
   batchProcessor.on('progress', (stats) => {
     console.log(`Processed: ${stats.completed}/${stats.total}`);
     console.log(`Failed: ${stats.failed}`);
     console.log(`Retries: ${stats.retries}`);
   });
   ```

3. **Error Handling**
   ```typescript
   try {
     const results = await batchProcessor.process(items);
     const failed = results.filter(r => r.error);
     
     if (failed.length > 0) {
       console.error(`Failed items: ${failed.length}`);
       // Handle failed items
     }
   } catch (error) {
     // Handle batch processing error
   }
   ```

## Lazy Loading

### Overview
The lazy loading system provides efficient data loading with pagination, caching, and preloading capabilities.

### Configuration
```typescript
const lazyConfig = {
  pageSize: 20, // Items per page
  maxConcurrent: 3, // Concurrent loading operations
  preloadCount: 2, // Number of pages to preload
  cacheSize: 100 // Maximum cached pages
};

const lazyLoader = new LazyLoader(loadDataPage, lazyConfig);
```

### Best Practices
1. **Pagination Implementation**
   ```typescript
   // Initial load
   const page1 = await lazyLoader.load();
   
   // Load next page using cursor
   const page2 = await lazyLoader.load({
     cursor: page1.nextCursor
   });
   
   // Load with filters
   const filteredPage = await lazyLoader.load({
     filter: { status: 'active' },
     sort: { createdAt: 'desc' }
   });
   ```

2. **Cache Management**
   ```typescript
   // Check cache before loading
   if (lazyLoader.hasCached(options)) {
     const page = await lazyLoader.load(options);
     // Use cached data
   }
   
   // Clear cache when data is stale
   lazyLoader.clearCache();
   ```

3. **Loading State Management**
   ```typescript
   // Check loading state
   if (lazyLoader.isLoading(options)) {
     // Show loading indicator
   }
   
   // Monitor loading count
   const activeLoads = lazyLoader.getLoadingCount();
   ```

## Memory Management

### Caching Strategies
1. **TTL-based Expiration**
   ```typescript
   // Set different TTLs based on data type
   await cacheManager.set('frequently-updated', data, 300); // 5 minutes
   await cacheManager.set('static-data', data, 86400); // 1 day
   ```

2. **Cache Size Limits**
   ```typescript
   // Configure cache size limits
   const lazyLoader = new LazyLoader(loadData, {
     cacheSize: 50 // Maximum number of pages to cache
   });
   ```

3. **Selective Caching**
   ```typescript
   // Cache only necessary data
   const shouldCache = (data) => data.size < 1000000; // 1MB
   
   if (shouldCache(data)) {
     await cacheManager.set(key, data);
   }
   ```

## Performance Monitoring

### Cache Monitoring
```typescript
// Monitor cache size
const cacheSize = cacheManager.getCacheSize();
console.log(`Cache entries: ${cacheSize}`);

// Monitor cache hits/misses
let hits = 0, misses = 0;

const getData = async (key) => {
  const cached = await cacheManager.get(key);
  if (cached) {
    hits++;
    return cached;
  }
  misses++;
  // Load and cache data
};
```

### Batch Processing Monitoring
```typescript
// Monitor batch processing performance
const startTime = Date.now();
const results = await batchProcessor.process(items);
const duration = Date.now() - startTime;

console.log(`Processed ${results.length} items in ${duration}ms`);
console.log(`Average time per item: ${duration / results.length}ms`);
```

### Memory Usage Monitoring
```typescript
// Monitor memory usage
const getMemoryUsage = () => {
  const used = process.memoryUsage();
  return {
    heapTotal: Math.round(used.heapTotal / 1024 / 1024),
    heapUsed: Math.round(used.heapUsed / 1024 / 1024),
    external: Math.round(used.external / 1024 / 1024)
  };
};

// Log memory usage periodically
setInterval(() => {
  console.log('Memory usage (MB):', getMemoryUsage());
}, 60000);
```

## Troubleshooting

### Common Issues

1. **High Memory Usage**
   - Reduce cache size limits
   - Implement more aggressive TTL policies
   - Monitor and clear unused cache entries

2. **Slow Batch Processing**
   - Adjust batch size and concurrency
   - Implement more efficient processing algorithms
   - Monitor and optimize database queries

3. **Cache Invalidation Issues**
   - Implement proper cache invalidation strategies
   - Use versioned cache keys
   - Monitor cache hit rates

### Performance Optimization Checklist

- [ ] Configure appropriate cache TTLs
- [ ] Set proper batch sizes and concurrency
- [ ] Implement efficient lazy loading
- [ ] Monitor memory usage
- [ ] Implement cache invalidation strategy
- [ ] Set up performance monitoring
- [ ] Configure error handling and retries
- [ ] Optimize database queries
- [ ] Implement connection pooling
- [ ] Set up logging and alerting

## Contact Information

For performance optimization support:
- Email: performance@your-domain.com
- Documentation: https://docs.your-domain.com/performance
- Monitoring Dashboard: https://metrics.your-domain.com 