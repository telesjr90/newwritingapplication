import CryptoJS from 'crypto-js';

interface EncryptionConfig {
  algorithm: string;
  keySize: number;
  iterations: number;
}

class EncryptionService {
  private config: EncryptionConfig;
  private secretKey: string;

  constructor(secretKey: string, config: Partial<EncryptionConfig> = {}) {
    this.secretKey = secretKey;
    this.config = {
      algorithm: config.algorithm || 'AES',
      keySize: config.keySize || 256,
      iterations: config.iterations || 1000,
    };
  }

  // Generate a secure key from password
  private generateKey(salt: string): string {
    return CryptoJS.PBKDF2(this.secretKey, salt, {
      keySize: this.config.keySize / 32,
      iterations: this.config.iterations,
    }).toString();
  }

  // Generate a random salt
  private generateSalt(): string {
    return CryptoJS.lib.WordArray.random(128 / 8).toString();
  }

  // Encrypt data
  encrypt(data: any): string {
    try {
      const salt = this.generateSalt();
      const key = this.generateKey(salt);

      // Convert data to string if it's not already
      const dataStr = typeof data === 'string' ? data : JSON.stringify(data);

      // Encrypt the data
      const encrypted = CryptoJS.AES.encrypt(dataStr, key).toString();

      // Combine salt and encrypted data
      return `${salt}:${encrypted}`;
    } catch (error) {
      console.error('Encryption failed:', error);
      throw new Error('Encryption failed');
    }
  }

  // Decrypt data
  decrypt(encryptedData: string): any {
    try {
      // Split salt and encrypted data
      const [salt, encrypted] = encryptedData.split(':');

      if (!salt || !encrypted) {
        throw new Error('Invalid encrypted data format');
      }

      const key = this.generateKey(salt);

      // Decrypt the data
      const decrypted = CryptoJS.AES.decrypt(encrypted, key).toString(CryptoJS.enc.Utf8);

      // Try to parse as JSON, return as string if parsing fails
      try {
        return JSON.parse(decrypted);
      } catch {
        return decrypted;
      }
    } catch (error) {
      console.error('Decryption failed:', error);
      throw new Error('Decryption failed');
    }
  }

  // Encrypt object fields selectively
  encryptFields(obj: any, fields: string[]): any {
    const result = { ...obj };
    for (const field of fields) {
      if (obj[field] !== undefined) {
        result[field] = this.encrypt(obj[field]);
      }
    }
    return result;
  }

  // Decrypt object fields selectively
  decryptFields(obj: any, fields: string[]): any {
    const result = { ...obj };
    for (const field of fields) {
      if (obj[field] !== undefined) {
        result[field] = this.decrypt(obj[field]);
      }
    }
    return result;
  }

  // Hash data (one-way encryption)
  hash(data: string): string {
    return CryptoJS.SHA256(data).toString();
  }

  // Generate a secure random token
  generateToken(length = 32): string {
    return CryptoJS.lib.WordArray.random(length).toString();
  }

  // Verify if data matches its hash
  verifyHash(data: string, hash: string): boolean {
    return this.hash(data) === hash;
  }

  // Update encryption configuration
  updateConfig(config: Partial<EncryptionConfig>): void {
    this.config = {
      ...this.config,
      ...config,
    };
  }

  // Update secret key
  updateSecretKey(newKey: string): void {
    this.secretKey = newKey;
  }

  // Encrypt data for transmission
  encryptForTransmission(data: any): { encrypted: string; token: string } {
    const token = this.generateToken();
    const encrypted = this.encrypt(data);
    return { encrypted, token };
  }

  // Verify and decrypt transmitted data
  decryptTransmission(data: { encrypted: string; token: string }): any {
    if (!data.encrypted || !data.token) {
      throw new Error('Invalid transmission format');
    }
    return this.decrypt(data.encrypted);
  }
}

// Create a singleton instance with environment variable
const secretKey = process.env.REACT_APP_ENCRYPTION_KEY || 'default-dev-key';
export const encryptionService = new EncryptionService(secretKey);

// Export the class for testing and custom instances
export default EncryptionService;
