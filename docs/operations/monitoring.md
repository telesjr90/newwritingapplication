# Monitoring and Operations Guide

## Metrics

### Key Performance Indicators (KPIs)
1. Analysis Response Time
   - Target: < 1 second
   - Alert threshold: > 3 seconds

2. Error Rate
   - Target: < 0.1%
   - Alert threshold: > 1%

3. System Resource Usage
   - Memory: < 80%
   - CPU: < 70%
   - Disk: < 75%

## Alerting Rules

\`\`\`yaml
groups:
  - name: dramatica-analysis
    rules:
      - alert: HighErrorRate
        expr: rate(analysis_errors_total[5m]) > 0.1
        for: 5m
        labels:
          severity: critical
      - alert: SlowAnalysis
        expr: analysis_duration_seconds > 30
        for: 5m
        labels:
          severity: warning
\`\`\`

## Logging

### Log Format
\`\`\`typescript
interface LogEntry {
    timestamp: string;    // ISO8601
    level: 'ERROR' | 'WARN' | 'INFO' | 'DEBUG';
    service: string;
    message: string;
    metadata?: Record<string, any>;
}
\`\`\`

## Troubleshooting Guide

### Common Issues
1. High Response Time
   - Check Redis cache hit rate
   - Monitor database performance
   - Review network latency

2. High Error Rate
   - Check input validation
   - Monitor third-party services
   - Review error logs 