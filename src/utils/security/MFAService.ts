import { Redis } from 'ioredis';
import speakeasy from 'speakeasy';
import QRCode from 'qrcode';
import { performanceMonitor } from '@/utils/security/performance/monitor';

export interface MFADevice {
  id: string;
  userId: string;
  type: 'authenticator' | 'sms' | 'email';
  secret?: string;
  verified: boolean;
  createdAt: Date;
  lastUsedAt?: Date;
}

export interface BackupCode {
  code: string;
  used: boolean;
  createdAt: Date;
  usedAt?: Date;
}

export class MFAService {
  private static instance: MFAService;
  private redis: Redis;
  private readonly backupCodesCount = 10;
  private readonly backupCodeLength = 8;
  private readonly verificationWindow = 1; // ±1 step for TOTP verification

  private constructor() {
    this.redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');
  }

  public static getInstance(): MFAService {
    if (!MFAService.instance) {
      MFAService.instance = new MFAService();
    }
    return MFAService.instance;
  }

  public async setupTOTP(userId: string): Promise<{
    secret: string;
    uri: string;
    qrCode: string;
  }> {
    performanceMonitor.mark('mfa-setup-start');
    try {
      const secret = speakeasy.generateSecret({
        length: 20,
        name: `YourApp:${userId}`,
      });

      const uri = speakeasy.otpauthURL({
        secret: secret.base32,
        label: `YourApp:${userId}`,
        algorithm: 'sha1',
      });

      const qrCode = await QRCode.toDataURL(uri);

      // Store secret temporarily until verified
      await this.redis.setex(
        `mfa:setup:${userId}`,
        300, // 5 minutes expiry
        secret.base32
      );

      return {
        secret: secret.base32,
        uri,
        qrCode,
      };
    } finally {
      performanceMonitor.mark('mfa-setup-end');
      performanceMonitor.measure(
        'mfa-setup',
        'mfa-setup-start',
        'mfa-setup-end'
      );
    }
  }

  public async verifyTOTP(userId: string, token: string): Promise<boolean> {
    performanceMonitor.mark('mfa-verify-start');
    try {
      const secret = await this.redis.get(`mfa:${userId}`);
      if (!secret) {return false;}

      return speakeasy.totp.verify({
        secret,
        encoding: 'base32',
        token,
        window: this.verificationWindow,
      });
    } finally {
      performanceMonitor.mark('mfa-verify-end');
      performanceMonitor.measure(
        'mfa-verify',
        'mfa-verify-start',
        'mfa-verify-end'
      );
    }
  }

  public async verifyAndEnableTOTP(userId: string, token: string): Promise<boolean> {
    performanceMonitor.mark('mfa-enable-start');
    try {
      const setupSecret = await this.redis.get(`mfa:setup:${userId}`);
      if (!setupSecret) {return false;}

      const isValid = speakeasy.totp.verify({
        secret: setupSecret,
        encoding: 'base32',
        token,
        window: this.verificationWindow,
      });

      if (isValid) {
        // Move secret from temporary storage to permanent
        await this.redis.del(`mfa:setup:${userId}`);
        await this.redis.set(`mfa:${userId}`, setupSecret);

        // Generate backup codes
        await this.generateBackupCodes(userId);
      }

      return isValid;
    } finally {
      performanceMonitor.mark('mfa-enable-end');
      performanceMonitor.measure(
        'mfa-enable',
        'mfa-enable-start',
        'mfa-enable-end'
      );
    }
  }

  public async generateBackupCodes(userId: string): Promise<string[]> {
    performanceMonitor.mark('backup-codes-gen-start');
    try {
      const codes: BackupCode[] = Array.from({ length: this.backupCodesCount }, () => ({
        code: this.generateBackupCode(),
        used: false,
        createdAt: new Date(),
      }));

      await this.redis.set(
        `mfa:backup:${userId}`,
        JSON.stringify(codes)
      );

      return codes.map(c => c.code);
    } finally {
      performanceMonitor.mark('backup-codes-gen-end');
      performanceMonitor.measure(
        'backup-codes-gen',
        'backup-codes-gen-start',
        'backup-codes-gen-end'
      );
    }
  }

  public async verifyBackupCode(userId: string, code: string): Promise<boolean> {
    performanceMonitor.mark('backup-code-verify-start');
    try {
      const codesData = await this.redis.get(`mfa:backup:${userId}`);
      if (!codesData) {return false;}

      const codes: BackupCode[] = JSON.parse(codesData);
      const codeIndex = codes.findIndex(c => c.code === code && !c.used);

      if (codeIndex === -1) {return false;}

      // Mark code as used
      codes[codeIndex].used = true;
      codes[codeIndex].usedAt = new Date();

      await this.redis.set(
        `mfa:backup:${userId}`,
        JSON.stringify(codes)
      );

      return true;
    } finally {
      performanceMonitor.mark('backup-code-verify-end');
      performanceMonitor.measure(
        'backup-code-verify',
        'backup-code-verify-start',
        'backup-code-verify-end'
      );
    }
  }

  private generateBackupCode(): string {
    const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    let code = '';
    for (let i = 0; i < this.backupCodeLength; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }

  public async disableMFA(userId: string): Promise<void> {
    await Promise.all([
      this.redis.del(`mfa:${userId}`),
      this.redis.del(`mfa:backup:${userId}`),
      this.redis.del(`mfa:setup:${userId}`),
    ]);
  }

  public async cleanup(): Promise<void> {
    await this.redis.quit();
  }
}

// Export singleton instance
export const mfaService = MFAService.getInstance(); 
