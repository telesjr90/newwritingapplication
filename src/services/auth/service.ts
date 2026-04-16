import { Redis } from 'ioredis';
import { OAuth2Client } from 'google-auth-library';
import { sign, verify } from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { dbService } from '@/services/auth/database/service';

interface TokenPayload {
  userId: string;
  email: string;
  roles: string[];
}

interface Session {
  id: string;
  userId: string;
  refreshToken: string;
  expiresAt: number;
  mfaVerified?: boolean;
}

export class AuthService {
  private static instance: AuthService;
  private redis: Redis;
  private oauthClient: OAuth2Client;

  private constructor() {
    this.redis = new Redis(process.env.REDIS_URL);
    this.oauthClient = new OAuth2Client(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.OAUTH_REDIRECT_URL
    );
  }

  public static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService();
    }
    return AuthService.instance;
  }

  // OAuth2/OIDC Authentication
  async authenticateWithGoogle(code: string) {
    const { tokens } = await this.oauthClient.getToken(code);
    const ticket = await this.oauthClient.verifyIdToken({
      idToken: tokens.id_token!,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();

    // Find or create user
    const db = dbService.getDb('write');
    const user = await db
      .selectFrom('users')
      .select(['id', 'email', 'roles'])
      .where('email', '=', payload!.email!)
      .executeTakeFirst();

    if (!user) {
      const newUser = await db
        .insertInto('users')
        .values({
          id: uuidv4(),
          email: payload!.email!,
          name: payload!.name,
        })
        .returning(['id', 'email', 'roles'])
        .executeTakeFirst();
      return this.createSession(newUser!);
    }

    return this.createSession(user);
  }

  // Session Management
  private async createSession(user: { id: string; email: string; roles: string[] }): Promise<{
    accessToken: string;
    refreshToken: string;
    sessionId: string;
  }> {
    const sessionId = uuidv4();
    const accessToken = this.generateAccessToken({
      userId: user.id,
      email: user.email,
      roles: user.roles,
    });
    const refreshToken = this.generateRefreshToken();

    const session: Session = {
      id: sessionId,
      userId: user.id,
      refreshToken,
      expiresAt: Date.now() + 30 * 24 * 60 * 60 * 1000, // 30 days
    };

    await this.redis.set(
      `session:${sessionId}`,
      JSON.stringify(session),
      'EX',
      30 * 24 * 60 * 60 // 30 days
    );

    return {
      accessToken,
      refreshToken,
      sessionId,
    };
  }

  async validateSession(sessionId: string): Promise<Session | null> {
    const sessionData = await this.redis.get(`session:${sessionId}`);
    if (!sessionData) {return null;}

    const session: Session = JSON.parse(sessionData);
    if (Date.now() > session.expiresAt) {
      await this.redis.del(`session:${sessionId}`);
      return null;
    }

    return session;
  }

  // Token Management
  private generateAccessToken(payload: TokenPayload): string {
    return sign(payload, process.env.JWT_SECRET!, {
      expiresIn: '15m',
    });
  }

  private generateRefreshToken(): string {
    return uuidv4();
  }

  async refreshAccessToken(sessionId: string, refreshToken: string): Promise<string | null> {
    const session = await this.validateSession(sessionId);
    if (!session || session.refreshToken !== refreshToken) {
      return null;
    }

    const user = await dbService
      .getDb('read')
      .selectFrom('users')
      .select(['id', 'email', 'roles'])
      .where('id', '=', session.userId)
      .executeTakeFirst();

    if (!user) {return null;}

    return this.generateAccessToken({
      userId: user.id,
      email: user.email,
      roles: user.roles,
    });
  }

  // Multi-factor Authentication
  async enableMFA(userId: string): Promise<string> {
    const secret = this.generateTOTPSecret();
    await this.redis.set(`mfa:${userId}`, secret);
    return secret;
  }

  async verifyMFA(userId: string, token: string): Promise<boolean> {
    const secret = await this.redis.get(`mfa:${userId}`);
    if (!secret) {return false;}

    const isValid = this.verifyTOTPToken(secret, token);
    if (isValid) {
      await this.redis.set(`mfa_verified:${userId}`, '1', 'EX', 300); // 5 minutes
    }
    return isValid;
  }

  private generateTOTPSecret(): string {
    // Implementation of TOTP secret generation
    return uuidv4();
  }

  private verifyTOTPToken(secret: string, token: string): boolean {
    // Implementation of TOTP token verification
    return true; // Placeholder
  }

  // Account Recovery
  async initiatePasswordReset(email: string): Promise<string> {
    const user = await dbService
      .getDb('read')
      .selectFrom('users')
      .select(['id'])
      .where('email', '=', email)
      .executeTakeFirst();

    if (!user) {throw new Error('User not found');}

    const resetToken = uuidv4();
    await this.redis.set(
      `reset:${resetToken}`,
      user.id,
      'EX',
      60 * 60 // 1 hour
    );

    return resetToken;
  }

  async resetPassword(token: string, newPassword: string): Promise<boolean> {
    const userId = await this.redis.get(`reset:${token}`);
    if (!userId) {return false;}

    await dbService
      .getDb('write')
      .updateTable('users')
      .set({ password: await this.hashPassword(newPassword) })
      .where('id', '=', userId)
      .execute();

    await this.redis.del(`reset:${token}`);
    return true;
  }

  private async hashPassword(password: string): Promise<string> {
    // Implementation of password hashing
    return password; // Placeholder
  }
}

export const authService = AuthService.getInstance(); 
