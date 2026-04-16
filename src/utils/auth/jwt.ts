import jwt from 'jsonwebtoken';
import { BeliefAuthenticationError } from '@/utils/auth/errors/types';

export interface JWTConfig {
  secret: string;
  accessTokenExpiry: string;
  issuer: string;
  audience: string;
}

export interface JWTPayload {
  sub: string;
  email: string;
  sessionId: string;
  iat?: number;
  exp?: number;
  iss?: string;
  aud?: string;
}

export class JWTService {
  private readonly config: JWTConfig;

  constructor(config: JWTConfig) {
    this.config = config;
  }

  public async generateAccessToken(
    payload: Omit<JWTPayload, 'iat' | 'exp' | 'iss' | 'aud'>
  ): Promise<string> {
    try {
      return jwt.sign(
        {
          ...payload,
          type: 'access',
        },
        this.config.secret,
        {
          expiresIn: this.config.accessTokenExpiry,
          issuer: this.config.issuer,
          audience: this.config.audience,
        }
      );
    } catch (error) {
      throw new BeliefAuthenticationError('Failed to generate access token', {
        cause: error instanceof Error ? error : new Error(String(error)),
      });
    }
  }

  public async verifyToken(token: string): Promise<JWTPayload> {
    try {
      const decoded = jwt.verify(token, this.config.secret, {
        issuer: this.config.issuer,
        audience: this.config.audience,
      });

      if (typeof decoded === 'string' || !decoded.sub || !decoded.email) {
        throw new BeliefAuthenticationError('Invalid token payload');
      }

      return decoded as JWTPayload;
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        throw new BeliefAuthenticationError('Token has expired');
      }
      if (error instanceof jwt.JsonWebTokenError) {
        throw new BeliefAuthenticationError('Invalid token');
      }
      throw new BeliefAuthenticationError('Failed to verify token', {
        cause: error instanceof Error ? error : new Error(String(error)),
      });
    }
  }

  public extractTokenFromHeader(header: string): string {
    const [type, token] = header.split(' ');
    if (type !== 'Bearer' || !token) {
      throw new BeliefAuthenticationError('Invalid authorization header');
    }
    return token;
  }
} 
