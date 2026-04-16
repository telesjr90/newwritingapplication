# Deployment Guide

## Overview
This guide outlines the deployment process for the Belief Analysis System, with a focus on security considerations and best practices.

## Prerequisites
1. Node.js 18.x or higher
2. PostgreSQL 14.x or higher
3. Redis 6.x or higher
4. SSL certificate
5. OAuth provider credentials

## Environment Setup

### 1. Security Environment Variables
```env
# Server
NODE_ENV=production
PORT=443
TRUST_PROXY=true

# JWT
JWT_SECRET=<strong-random-secret>
JWT_ACCESS_EXPIRY=15m
JWT_ISSUER=belief-system
JWT_AUDIENCE=belief-system-client

# OAuth
OAUTH_GOOGLE_CLIENT_ID=<your-client-id>
OAUTH_GOOGLE_CLIENT_SECRET=<your-client-secret>
OAUTH_GOOGLE_CALLBACK_URL=https://your-domain.com/auth/google/callback

# Session
SESSION_SECRET=<strong-random-secret>
SESSION_EXPIRY=24h
SESSION_CLEANUP_INTERVAL=1h

# Rate Limiting
RATE_LIMIT_WINDOW=15m
RATE_LIMIT_MAX_REQUESTS=100
RATE_LIMIT_CLEANUP_INTERVAL=1h

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=belief_system
DB_USER=<db-user>
DB_PASSWORD=<strong-password>
DB_SSL=true

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=<strong-password>
REDIS_SSL=true
```

### 2. SSL Configuration
```nginx
server {
    listen 443 ssl http2;
    server_name your-domain.com;

    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;
    ssl_session_timeout 1d;
    ssl_session_cache shared:SSL:50m;
    ssl_session_tickets off;

    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256:ECDHE-ECDSA-AES256-GCM-SHA384:ECDHE-RSA-AES256-GCM-SHA384:ECDHE-ECDSA-CHACHA20-POLY1305:ECDHE-RSA-CHACHA20-POLY1305:DHE-RSA-AES128-GCM-SHA256:DHE-RSA-AES256-GCM-SHA384;
    ssl_prefer_server_ciphers off;

    add_header Strict-Transport-Security "max-age=63072000" always;
}
```

## Deployment Steps

### 1. Database Setup
```sql
-- Create database with secure defaults
CREATE DATABASE belief_system
    WITH 
    ENCODING = 'UTF8'
    LC_COLLATE = 'en_US.UTF-8'
    LC_CTYPE = 'en_US.UTF-8'
    TEMPLATE = template0;

-- Create secure user with minimal privileges
CREATE USER belief_system_user WITH PASSWORD '<strong-password>';
GRANT CONNECT ON DATABASE belief_system TO belief_system_user;
GRANT USAGE ON SCHEMA public TO belief_system_user;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO belief_system_user;
```

### 2. Redis Setup
```bash
# Secure Redis configuration
protected-mode yes
port 6379
bind 127.0.0.1
requirepass <strong-password>
maxmemory 2gb
maxmemory-policy allkeys-lru
```

### 3. Application Deployment

#### Build Process
```bash
# Install dependencies
npm ci --production

# Build application
npm run build

# Run security audit
npm audit

# Run tests
npm test
```

#### Process Management
```json
{
  "apps": [{
    "name": "belief-system",
    "script": "dist/server.js",
    "instances": "max",
    "exec_mode": "cluster",
    "env_production": {
      "NODE_ENV": "production"
    },
    "max_memory_restart": "1G",
    "error_file": "logs/error.log",
    "out_file": "logs/out.log",
    "merge_logs": true,
    "log_date_format": "YYYY-MM-DD HH:mm:ss Z"
  }]
}
```

## Security Checklist

### 1. Environment
- [ ] All sensitive environment variables are set
- [ ] Production mode is enabled
- [ ] Debug mode is disabled
- [ ] Error reporting is configured securely
- [ ] Logging is configured properly

### 2. SSL/TLS
- [ ] Valid SSL certificate is installed
- [ ] HSTS is enabled
- [ ] Secure SSL configuration is applied
- [ ] Certificate auto-renewal is configured

### 3. Authentication
- [ ] OAuth providers are configured
- [ ] JWT secret is secure and rotatable
- [ ] Session configuration is secure
- [ ] Rate limiting is enabled

### 4. Database
- [ ] Database user has minimal privileges
- [ ] SSL connections are enforced
- [ ] Backups are configured
- [ ] Connection pooling is optimized

### 5. Monitoring
- [ ] Error monitoring is set up
- [ ] Performance monitoring is configured
- [ ] Security alerts are enabled
- [ ] Logging is properly configured

## Monitoring & Maintenance

### 1. Security Monitoring
```bash
# Monitor failed login attempts
tail -f logs/auth.log | grep "Failed login"

# Monitor rate limit exceeded
tail -f logs/access.log | grep "Rate limit exceeded"

# Monitor security headers
curl -I https://your-domain.com
```

### 2. Performance Monitoring
```bash
# Monitor CPU and memory usage
pm2 monit

# Monitor Redis memory usage
redis-cli info memory

# Monitor database connections
psql -c "SELECT * FROM pg_stat_activity;"
```

### 3. Backup Strategy
```bash
# Database backup
pg_dump -Fc belief_system > backup.dump

# Redis backup
redis-cli save

# Application state backup
tar -czf backup.tar.gz /path/to/app
```

## Troubleshooting

### Common Issues

1. Rate Limiting Issues
```bash
# Clear rate limit data
redis-cli
> KEYS "ratelimit:*"
> DEL [key]
```

2. Session Issues
```bash
# Clear expired sessions
redis-cli
> KEYS "sess:*"
> TTL [key]
```

3. OAuth Issues
```bash
# Check OAuth logs
tail -f logs/oauth.log
```

## Security Best Practices

### 1. Regular Updates
```bash
# Update dependencies
npm audit fix

# Update system packages
apt update && apt upgrade

# Update SSL certificates
certbot renew
```

### 2. Security Scanning
```bash
# Run security audit
npm audit

# Run vulnerability scan
snyk test

# Check for known vulnerabilities
OWASP ZAP scan
```

### 3. Monitoring
```bash
# Set up log monitoring
tail -f logs/*.log | grep -i "error\|warning\|critical"

# Monitor system resources
htop

# Monitor network connections
netstat -tulpn
```

## Recovery Procedures

### 1. Data Recovery
```bash
# Restore database
pg_restore -d belief_system backup.dump

# Restore Redis
redis-cli
> FLUSHALL
> RESTORE [key] [ttl] [serialized-value]
```

### 2. System Recovery
```bash
# Rollback deployment
pm2 revert [target]

# Restore configuration
cp /path/to/backup/config.json /path/to/app/config.json
```

## Contact Information

- Security Team: security@your-domain.com
- DevOps Team: devops@your-domain.com
- Emergency Contact: emergency@your-domain.com 