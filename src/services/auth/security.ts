import { Request, Response, NextFunction } from 'express';
import { Redis } from 'ioredis';
import { v4 as uuidv4 } from 'uuid';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';

export class SecurityService {
  private static instance: SecurityService;
  private redis: Redis;

  private constructor() {
    this.redis = new Redis(process.env.REDIS_URL);
  }

  public static getInstance(): SecurityService {
    if (!SecurityService.instance) {
      SecurityService.instance = new SecurityService();
    }
    return SecurityService.instance;
  }

  // CSRF Protection with Double Submit Cookie Pattern
  public csrfProtection = async (req: Request, res: Response, next: NextFunction) => {
    if (req.method === 'GET') {
      const token = uuidv4();
      res.cookie('XSRF-TOKEN', token, {
        httpOnly: false,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
      });
      return next();
    }

    const cookieToken = req.cookies['XSRF-TOKEN'];
    const headerToken = req.headers['x-xsrf-token'];

    if (!cookieToken || !headerToken || cookieToken !== headerToken) {
      return res.status(403).json({ error: 'CSRF token validation failed' });
    }

    next();
  };

  // Content Security Policy
  public cspMiddleware = helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", 'data:', 'https:'],
        connectSrc: ["'self'", process.env.API_URL],
        fontSrc: ["'self'", 'https:', 'data:'],
        objectSrc: ["'none'"],
        mediaSrc: ["'self'"],
        frameSrc: ["'none'"],
      },
    },
    xssFilter: true,
    noSniff: true,
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    frameguard: { action: 'deny' },
    hsts: {
      maxAge: 31536000,
      includeSubDomains: true,
      preload: true,
    },
  });

  // Rate Limiting with Token Bucket Algorithm
  private async getRateLimit(ip: string, limit: number, window: number): Promise<boolean> {
    const now = Date.now();
    const key = `ratelimit:${ip}`;
    
    const bucket = await this.redis.hgetall(key);
    if (!bucket.tokens) {
      await this.redis.hmset(key, {
        tokens: limit - 1,
        last: now,
      });
      await this.redis.expire(key, window);
      return true;
    }

    const tokens = parseInt(bucket.tokens);
    const last = parseInt(bucket.last);
    const elapsed = now - last;
    const newTokens = Math.min(limit, tokens + elapsed * (limit / window));

    if (newTokens < 1) {return false;}

    await this.redis.hmset(key, {
      tokens: newTokens - 1,
      last: now,
    });
    return true;
  }

  public rateLimiter = (limit: number = 100, window: number = 60000) => {
    return async (req: Request, res: Response, next: NextFunction) => {
      const ip = req.ip;
      const allowed = await this.getRateLimit(ip, limit, window);
      
      if (!allowed) {
        return res.status(429).json({
          error: 'Too many requests',
          retryAfter: window / 1000,
        });
      }

      next();
    };
  };

  // Request Validation with Schema
  public validateRequest = (schema: z.ZodSchema) => {
    return async (req: Request, res: Response, next: NextFunction) => {
      try {
        await schema.parseAsync(req.body);
        next();
      } catch (error) {
        if (error instanceof z.ZodError) {
          return res.status(400).json({
            error: 'Validation failed',
            details: error.errors,
          });
        }
        next(error);
      }
    };
  };

  // Security Headers
  public securityHeaders = (req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');
    next();
  };

  // Audit Logging
  public auditLog = (req: Request, res: Response, next: NextFunction) => {
    const startTime = Date.now();
    const logData = {
      timestamp: new Date().toISOString(),
      method: req.method,
      url: req.originalUrl,
      ip: req.ip,
      userAgent: req.headers['user-agent'],
      userId: (req as any).user?.id,
      requestId: uuidv4(),
    };

    // Log request
    console.log('Audit Log - Request:', logData);

    // Capture response data
    const originalJson = res.json;
    res.json = function(body) {
      const endTime = Date.now();
      const responseData = {
        ...logData,
        statusCode: res.statusCode,
        duration: endTime - startTime,
        response: body,
      };

      // Log response
      console.log('Audit Log - Response:', responseData);

      // Store audit log in Redis with 30-day retention
      const auditKey = `audit:${logData.requestId}`;
      this.redis.set(auditKey, JSON.stringify(responseData), 'EX', 30 * 24 * 60 * 60);

      return originalJson.call(this, body);
    };

    next();
  };
}

export const securityService = SecurityService.getInstance(); 