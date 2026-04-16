import { createHash } from 'crypto';
import { performanceMonitor } from '@/utils/security/performance/monitor';

export interface DeviceInfo {
  userAgent: string;
  ip: string;
  language?: string;
  platform?: string;
  screenResolution?: string;
  timezone?: string;
  additionalHeaders?: Record<string, string>;
}

export interface DeviceFingerprint {
  id: string;
  deviceInfo: DeviceInfo;
  firstSeen: number;
  lastSeen: number;
  trustScore: number;
  isKnownDevice: boolean;
}

export class DeviceFingerprintService {
  private static instance: DeviceFingerprintService;
  private knownDevices: Map<string, DeviceFingerprint> = new Map();
  private readonly trustThreshold = 0.7;
  private readonly maxDevicesPerUser = 5;

  private constructor() {}

  public static getInstance(): DeviceFingerprintService {
    if (!DeviceFingerprintService.instance) {
      DeviceFingerprintService.instance = new DeviceFingerprintService();
    }
    return DeviceFingerprintService.instance;
  }

  public generateFingerprint(deviceInfo: DeviceInfo): string {
    performanceMonitor.mark('device-fingerprint-start');
    try {
      const fingerprintData = [
        deviceInfo.userAgent,
        deviceInfo.ip,
        deviceInfo.language,
        deviceInfo.platform,
        deviceInfo.screenResolution,
        deviceInfo.timezone,
        ...Object.entries(deviceInfo.additionalHeaders || {}).map(([k, v]) => `${k}:${v}`),
      ].filter(Boolean).join('|');

      const hash = createHash('sha256')
        .update(fingerprintData)
        .digest('hex');

      return hash;
    } finally {
      performanceMonitor.mark('device-fingerprint-end');
      performanceMonitor.measure(
        'device-fingerprint-generation',
        'device-fingerprint-start',
        'device-fingerprint-end'
      );
    }
  }

  public async registerDevice(userId: string, deviceInfo: DeviceInfo): Promise<DeviceFingerprint> {
    performanceMonitor.mark('device-registration-start');
    try {
      const fingerprintId = this.generateFingerprint(deviceInfo);
      const userDeviceKey = `${userId}:${fingerprintId}`;

      let deviceFingerprint = this.knownDevices.get(userDeviceKey);
      const now = Date.now();

      if (!deviceFingerprint) {
        // Check if user has too many devices
        const userDevices = Array.from(this.knownDevices.keys())
          .filter(key => key.startsWith(`${userId}:`));

        if (userDevices.length >= this.maxDevicesPerUser) {
          // Remove oldest device
          const oldestDevice = userDevices
            .map(key => this.knownDevices.get(key)!)
            .sort((a, b) => a.lastSeen - b.lastSeen)[0];
          this.knownDevices.delete(`${userId}:${oldestDevice.id}`);
        }

        deviceFingerprint = {
          id: fingerprintId,
          deviceInfo,
          firstSeen: now,
          lastSeen: now,
          trustScore: 0.1,
          isKnownDevice: false,
        };
      } else {
        deviceFingerprint = {
          ...deviceFingerprint,
          lastSeen: now,
          trustScore: Math.min(deviceFingerprint.trustScore + 0.1, 1),
          isKnownDevice: true,
        };
      }

      this.knownDevices.set(userDeviceKey, deviceFingerprint);
      return deviceFingerprint;
    } finally {
      performanceMonitor.mark('device-registration-end');
      performanceMonitor.measure(
        'device-registration',
        'device-registration-start',
        'device-registration-end'
      );
    }
  }

  public async validateDevice(userId: string, deviceInfo: DeviceInfo): Promise<{
    isValid: boolean;
    requiresVerification: boolean;
    trustScore: number;
  }> {
    performanceMonitor.mark('device-validation-start');
    try {
      const fingerprintId = this.generateFingerprint(deviceInfo);
      const userDeviceKey = `${userId}:${fingerprintId}`;
      const deviceFingerprint = this.knownDevices.get(userDeviceKey);

      if (!deviceFingerprint) {
        return {
          isValid: false,
          requiresVerification: true,
          trustScore: 0,
        };
      }

      const requiresVerification = deviceFingerprint.trustScore < this.trustThreshold;

      return {
        isValid: true,
        requiresVerification,
        trustScore: deviceFingerprint.trustScore,
      };
    } finally {
      performanceMonitor.mark('device-validation-end');
      performanceMonitor.measure(
        'device-validation',
        'device-validation-start',
        'device-validation-end'
      );
    }
  }

  public async getKnownDevices(userId: string): Promise<DeviceFingerprint[]> {
    return Array.from(this.knownDevices.entries())
      .filter(([key]) => key.startsWith(`${userId}:`))
      .map(([_, device]) => device);
  }

  public async removeDevice(userId: string, fingerprintId: string): Promise<void> {
    this.knownDevices.delete(`${userId}:${fingerprintId}`);
  }
}

// Export singleton instance
export const deviceFingerprintService = DeviceFingerprintService.getInstance(); 
