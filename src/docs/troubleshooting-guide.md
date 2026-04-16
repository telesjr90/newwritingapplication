# Troubleshooting Guide

## Overview
This guide provides solutions for common issues that may be encountered while using the Belief Analysis System, including authentication, security, and performance-related problems.

## Authentication Issues

### OAuth Integration

#### 1. OAuth Provider Connection Failed
```
Error: Failed to connect to OAuth provider
```

**Possible Causes:**
- Invalid client credentials
- Incorrect provider configuration
- Network connectivity issues

**Solutions:**
1. Verify credentials:
   ```typescript
   // Check environment variables
   console.log({
     clientId: process.env.OAUTH_GOOGLE_CLIENT_ID,
     redirectUri: process.env.OAUTH_GOOGLE_CALLBACK_URL
   });
   ```

2. Validate provider configuration:
   ```typescript
   await oauthService.registerProvider({
     id: 'google',
     name: 'Google',
     clientId: process.env.GOOGLE_CLIENT_ID,
     clientSecret: process.env.GOOGLE_CLIENT_SECRET,
     authorizeUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
     tokenUrl: 'https://oauth2.googleapis.com/token',
     userInfoUrl: 'https://www.googleapis.com/oauth2/v3/userinfo',
     scope: ['profile', 'email'],
     redirectUri: process.env.GOOGLE_CALLBACK_URL
   });
   ```

3. Check network connectivity:
   ```bash
   curl -v https://accounts.google.com/o/oauth2/v2/auth
   ```

#### 2. Token Exchange Failed
```
Error: Failed to exchange authorization code for tokens
```

**Possible Causes:**
- Expired authorization code
- Invalid redirect URI
- Code already used

**Solutions:**
1. Implement proper error handling:
   ```typescript
   try {
     const tokens = await oauthService.exchangeCode(providerId, code);
   } catch (error) {
     if (error.message.includes('expired')) {
       // Redirect to authorization URL
       return redirectToAuth();
     }
     // Handle other errors
   }
   ```

2. Verify redirect URI matches:
   ```typescript
   // Should exactly match the one registered with provider
   const redirectUri = new URL('/auth/callback', baseUrl).toString();
   ```

### JWT Authentication

#### 1. Token Validation Failed
```
Error: Invalid token signature
```

**Possible Causes:**
- Wrong secret key
- Token tampering
- Expired token

**Solutions:**
1. Check JWT configuration:
   ```typescript
   const jwtConfig = {
     secret: process.env.JWT_SECRET,
     expiresIn: '15m',
     issuer: 'belief-system',
     audience: 'belief-system-client'
   };
   ```

2. Implement proper token verification:
   ```typescript
   try {
     const payload = await jwtService.verifyToken(token);
   } catch (error) {
     if (error.name === 'TokenExpiredError') {
       // Handle expired token
       return refreshToken();
     }
     // Handle other validation errors
   }
   ```

## Security Issues

### Rate Limiting

#### 1. Too Many Requests
```
Error: Rate limit exceeded
```

**Possible Causes:**
- High traffic
- Aggressive scraping
- Misconfigured limits

**Solutions:**
1. Check rate limit configuration:
   ```typescript
   const rateLimitConfig = {
     windowMs: 15 * 60 * 1000, // 15 minutes
     max: 100, // Limit each IP to 100 requests per windowMs
     message: 'Too many requests, please try again later'
   };
   ```

2. Monitor rate limit metrics:
   ```typescript
   // Log rate limit hits
   rateLimitMiddleware.on('hit', (req) => {
     console.log(`Rate limit hit: ${req.ip}`);
   });
   ```

### CORS Issues

#### 1. CORS Policy Blocked Request
```
Error: Cross-Origin Request Blocked
```

**Possible Causes:**
- Misconfigured CORS policy
- Invalid origin
- Missing headers

**Solutions:**
1. Verify CORS configuration:
   ```typescript
   const corsConfig = {
     origin: ['https://allowed-domain.com'],
     methods: ['GET', 'POST'],
     allowedHeaders: ['Content-Type', 'Authorization'],
     credentials: true
   };
   ```

2. Debug CORS issues:
   ```typescript
   // Log CORS preflight requests
   app.use((req, res, next) => {
     if (req.method === 'OPTIONS') {
       console.log('CORS Preflight:', {
         origin: req.headers.origin,
         method: req.headers['access-control-request-method'],
         headers: req.headers['access-control-request-headers']
       });
     }
     next();
   });
   ```

## Performance Issues

### Caching

#### 1. Cache Miss Rate Too High
```
Warning: High cache miss rate detected
```

**Possible Causes:**
- Short TTL
- Cache eviction
- Invalid cache keys

**Solutions:**
1. Monitor cache metrics:
   ```typescript
   const cacheStats = {
     hits: 0,
     misses: 0,
     getHitRate: () => (
       this.hits / (this.hits + this.misses) * 100
     )
   };
   ```

2. Optimize cache configuration:
   ```typescript
   const cacheConfig = {
     ttl: 3600, // Increase TTL
     prefix: 'app',
     maxItems: 10000 // Increase cache size
   };
   ```

### Batch Processing

#### 1. Batch Processing Too Slow
```
Warning: Batch processing exceeded time limit
```

**Possible Causes:**
- Batch size too large
- Resource constraints
- Inefficient processing

**Solutions:**
1. Adjust batch configuration:
   ```typescript
   const batchConfig = {
     batchSize: 50, // Reduce batch size
     concurrency: 3, // Adjust concurrency
     timeout: 5000 // Set reasonable timeout
   };
   ```

2. Monitor batch performance:
   ```typescript
   batchProcessor.on('progress', (stats) => {
     const avgTimePerItem = stats.duration / stats.completed;
     if (avgTimePerItem > 1000) {
       console.warn('Slow batch processing detected');
     }
   });
   ```

### Memory Usage

#### 1. High Memory Consumption
```
Warning: Memory usage exceeds threshold
```

**Possible Causes:**
- Memory leaks
- Large dataset caching
- Inefficient data structures

**Solutions:**
1. Monitor memory usage:
   ```typescript
   const memoryMonitor = setInterval(() => {
     const used = process.memoryUsage();
     if (used.heapUsed > 1024 * 1024 * 512) { // 512MB
       console.warn('High memory usage detected');
     }
   }, 60000);
   ```

2. Implement memory limits:
   ```typescript
   const cacheConfig = {
     maxSize: 1024 * 1024 * 100, // 100MB
     checkFrequency: 60000 // Check every minute
   };
   ```

## System Health Checks

### 1. Database Connectivity
```typescript
async function checkDatabaseHealth(): Promise<boolean> {
  try {
    await db.query('SELECT 1');
    return true;
  } catch (error) {
    console.error('Database health check failed:', error);
    return false;
  }
}
```

### 2. Redis Connectivity
```typescript
async function checkRedisHealth(): Promise<boolean> {
  try {
    await redis.ping();
    return true;
  } catch (error) {
    console.error('Redis health check failed:', error);
    return false;
  }
}
```

### 3. System Resources
```typescript
function checkSystemResources(): void {
  const resources = {
    memory: process.memoryUsage(),
    cpu: process.cpuUsage(),
    uptime: process.uptime()
  };
  
  console.log('System resources:', resources);
}
```

## Logging and Monitoring

### 1. Error Logging
```typescript
function logError(error: Error, context: object = {}): void {
  console.error({
    timestamp: new Date().toISOString(),
    error: {
      name: error.name,
      message: error.message,
      stack: error.stack
    },
    context
  });
}
```

### 2. Performance Monitoring
```typescript
function monitorPerformance(operation: string): () => void {
  const start = process.hrtime();
  
  return () => {
    const [seconds, nanoseconds] = process.hrtime(start);
    const duration = seconds * 1000 + nanoseconds / 1e6;
    
    console.log(`${operation} took ${duration}ms`);
  };
}
```

## Emergency Procedures

### 1. System Recovery
```typescript
async function emergencyRecovery(): Promise<void> {
  // Clear all caches
  await cacheManager.clear();
  
  // Reset rate limits
  await rateLimitStore.reset();
  
  // Reconnect to services
  await reconnectServices();
  
  console.log('Emergency recovery completed');
}
```

### 2. Data Backup
```typescript
async function emergencyBackup(): Promise<void> {
  const timestamp = Date.now();
  
  // Backup database
  await backupDatabase(`backup_${timestamp}.sql`);
  
  // Backup Redis data
  await backupRedis(`redis_${timestamp}.rdb`);
  
  console.log('Emergency backup completed');
}
```

## Contact Information

### Technical Support
- Email: support@your-domain.com
- Emergency: emergency@your-domain.com
- Phone: [Emergency Phone Number]

### Documentation
- API Docs: https://docs.your-domain.com/api
- Status Page: https://status.your-domain.com
- Knowledge Base: https://docs.your-domain.com/kb 