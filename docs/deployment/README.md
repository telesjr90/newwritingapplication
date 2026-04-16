# Deployment Guide

## Prerequisites

- Node.js 16.x or later
- npm 7.x or later
- Access to deployment environment
- Required environment variables

## Environment Setup

1. Create environment variables file:

```bash
# .env.production
VITE_API_URL=https://api.example.com
VITE_MONITORING_KEY=your-key
VITE_ENVIRONMENT=production
```

2. Install dependencies:

```bash
npm ci --production
```

## Build Process

1. Build the application:

```bash
npm run build
```

2. Verify the build:

```bash
npm run preview
```

## Deployment Options

### Docker Deployment

1. Build Docker image:

```dockerfile
# Dockerfile
FROM node:18-alpine as builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

2. Run container:

```bash
docker build -t analysis-app .
docker run -p 80:80 analysis-app
```

### Static Hosting (AWS S3 + CloudFront)

1. Configure S3 bucket:

```bash
aws s3 mb s3://your-bucket-name
aws s3 website s3://your-bucket-name --index-document index.html
```

2. Upload files:

```bash
aws s3 sync dist/ s3://your-bucket-name --delete
```

3. CloudFront configuration:

```json
{
  "DefaultRootObject": "index.html",
  "CustomErrorResponses": [
    {
      "ErrorCode": 404,
      "ResponseCode": 200,
      "ResponsePagePath": "/index.html"
    }
  ]
}
```

### Vercel Deployment

1. Install Vercel CLI:

```bash
npm i -g vercel
```

2. Deploy:

```bash
vercel
```

## Performance Monitoring

1. Enable monitoring:

```typescript
// src/main.tsx
import { performanceMonitoring } from './services/performanceMonitoring';

if (process.env.NODE_ENV === 'production') {
  performanceMonitoring.initialize({
    sampleRate: 0.1,
    reportingEndpoint: process.env.VITE_MONITORING_URL
  });
}
```

2. Set up alerts:

```typescript
// monitoring-config.ts
export const alerts = {
  highLatency: {
    threshold: 1000,
    period: '5m',
    condition: 'p95 > threshold'
  },
  errorRate: {
    threshold: 0.01,
    period: '1h',
    condition: 'rate > threshold'
  }
};
```

## Security Considerations

1. Enable security headers:

```nginx
# nginx.conf
add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
add_header X-Frame-Options "SAMEORIGIN" always;
add_header X-XSS-Protection "1; mode=block" always;
add_header X-Content-Type-Options "nosniff" always;
add_header Content-Security-Policy "default-src 'self';" always;
```

2. Configure CORS:

```typescript
// vite.config.ts
export default defineConfig({
  server: {
    cors: {
      origin: ['https://allowed-domain.com'],
      methods: ['GET', 'POST'],
      credentials: true
    }
  }
});
```

## Rollback Procedure

1. Keep deployment artifacts:

```bash
# deploy.sh
DEPLOY_ID=$(date +%Y%m%d_%H%M%S)
cp -r dist/ deployments/$DEPLOY_ID
ln -sf deployments/$DEPLOY_ID current
```

2. Rollback script:

```bash
# rollback.sh
PREVIOUS_DEPLOY=$(ls -t deployments | sed -n 2p)
ln -sf deployments/$PREVIOUS_DEPLOY current
``` 