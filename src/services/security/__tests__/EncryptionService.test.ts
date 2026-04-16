import EncryptionService from '../EncryptionService';

describe('EncryptionService', () => {
  let encryptionService: EncryptionService;
  const testSecretKey = 'test-secret-key';
  const testData = {
    string: 'Hello World',
    number: 42,
    object: { foo: 'bar' },
  };

  beforeEach(() => {
    encryptionService = new EncryptionService(testSecretKey);
  });

  describe('encryption and decryption', () => {
    it('should encrypt and decrypt string data correctly', () => {
      const encrypted = encryptionService.encrypt(testData.string);
      expect(typeof encrypted).toBe('string');
      expect(encrypted).toContain(':'); // Should contain salt

      const decrypted = encryptionService.decrypt(encrypted);
      expect(decrypted).toBe(testData.string);
    });

    it('should encrypt and decrypt object data correctly', () => {
      const encrypted = encryptionService.encrypt(testData.object);
      const decrypted = encryptionService.decrypt(encrypted);
      expect(decrypted).toEqual(testData.object);
    });

    it('should handle numbers correctly', () => {
      const encrypted = encryptionService.encrypt(testData.number);
      const decrypted = encryptionService.decrypt(encrypted);
      expect(decrypted).toBe(testData.number);
    });

    it('should throw error for invalid encrypted data', () => {
      expect(() => encryptionService.decrypt('invalid-data')).toThrow();
    });
  });

  describe('field encryption', () => {
    const testObject = {
      sensitive: 'secret',
      public: 'open',
      nested: { sensitive: 'secret' },
    };

    it('should encrypt specified fields only', () => {
      const encrypted = encryptionService.encryptFields(testObject, ['sensitive']);
      expect(encrypted.sensitive).not.toBe(testObject.sensitive);
      expect(encrypted.public).toBe(testObject.public);
    });

    it('should decrypt specified fields only', () => {
      const encrypted = encryptionService.encryptFields(testObject, ['sensitive']);
      const decrypted = encryptionService.decryptFields(encrypted, ['sensitive']);
      expect(decrypted).toEqual(testObject);
    });
  });

  describe('hashing', () => {
    it('should generate consistent hashes', () => {
      const hash1 = encryptionService.hash(testData.string);
      const hash2 = encryptionService.hash(testData.string);
      expect(hash1).toBe(hash2);
    });

    it('should verify hashes correctly', () => {
      const hash = encryptionService.hash(testData.string);
      expect(encryptionService.verifyHash(testData.string, hash)).toBe(true);
      expect(encryptionService.verifyHash('wrong data', hash)).toBe(false);
    });
  });

  describe('token generation', () => {
    it('should generate tokens of specified length', () => {
      const token = encryptionService.generateToken(16);
      expect(typeof token).toBe('string');
      expect(token.length).toBeGreaterThan(0);
    });

    it('should generate unique tokens', () => {
      const token1 = encryptionService.generateToken();
      const token2 = encryptionService.generateToken();
      expect(token1).not.toBe(token2);
    });
  });

  describe('transmission encryption', () => {
    it('should encrypt and decrypt transmitted data', () => {
      const { encrypted, token } = encryptionService.encryptForTransmission(testData.object);
      expect(encrypted).toBeDefined();
      expect(token).toBeDefined();

      const decrypted = encryptionService.decryptTransmission({ encrypted, token });
      expect(decrypted).toEqual(testData.object);
    });

    it('should throw error for invalid transmission format', () => {
      expect(() => encryptionService.decryptTransmission({ encrypted: '', token: '' })).toThrow();
    });
  });

  describe('configuration', () => {
    it('should update config correctly', () => {
      encryptionService.updateConfig({ keySize: 512 });
      const encrypted = encryptionService.encrypt(testData.string);
      const decrypted = encryptionService.decrypt(encrypted);
      expect(decrypted).toBe(testData.string);
    });

    it('should update secret key correctly', () => {
      const newKey = 'new-secret-key';
      encryptionService.updateSecretKey(newKey);
      const encrypted = encryptionService.encrypt(testData.string);
      const decrypted = encryptionService.decrypt(encrypted);
      expect(decrypted).toBe(testData.string);
    });
  });
});
