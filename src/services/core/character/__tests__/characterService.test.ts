import { Redis } from 'ioredis';
import { CharacterSchema, CharacterService } from '../characterService';

// Mock Redis
jest.mock('ioredis');

describe('CharacterService', () => {
  let mockRedis: jest.Mocked<Redis>;

  beforeEach(() => {
    mockRedis = new Redis() as jest.Mocked<Redis>;
    jest.spyOn(global.crypto, 'randomUUID').mockReturnValue('test-uuid');
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    const validCharacterData = {
      name: 'Test Character',
      level: 1,
      class: 'Warrior',
      stats: {
        health: 100,
        mana: 50,
        strength: 10,
        dexterity: 8,
        intelligence: 6,
      },
    };

    it('should create a valid character', async () => {
      mockRedis.setex.mockResolvedValue('OK');

      const result = await CharacterService.create(validCharacterData);

      expect(result).toMatchObject({
        id: 'test-uuid',
        ...validCharacterData,
      });
      expect(result.createdAt).toBeInstanceOf(Date);
      expect(result.updatedAt).toBeInstanceOf(Date);
      expect(mockRedis.setex).toHaveBeenCalled();
    });

    it('should throw error for invalid character data', async () => {
      const invalidData = {
        name: '', // Invalid: too short
        level: 0, // Invalid: below minimum
        class: 'Warrior',
        stats: {
          health: -100, // Invalid: negative
          mana: 50,
          strength: 10,
          dexterity: 8,
          intelligence: 6,
        },
      };

      await expect(CharacterService.create(invalidData)).rejects.toThrow('Validation error');
    });
  });

  describe('get', () => {
    const mockCharacter = {
      id: 'test-uuid',
      name: 'Test Character',
      level: 1,
      class: 'Warrior',
      stats: {
        health: 100,
        mana: 50,
        strength: 10,
        dexterity: 8,
        intelligence: 6,
      },
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    it('should return character from cache', async () => {
      mockRedis.get.mockResolvedValue(JSON.stringify(mockCharacter));

      const result = await CharacterService.get('test-uuid');

      expect(result).toMatchObject(mockCharacter);
      expect(mockRedis.get).toHaveBeenCalledWith('character:test-uuid');
    });

    it('should return null for non-existent character', async () => {
      mockRedis.get.mockResolvedValue(null);

      const result = await CharacterService.get('non-existent');

      expect(result).toBeNull();
      expect(mockRedis.get).toHaveBeenCalledWith('character:non-existent');
    });

    it('should throw error for invalid cached data', async () => {
      mockRedis.get.mockResolvedValue('{"invalid": "data"}');

      await expect(CharacterService.get('test-uuid')).rejects.toThrow('Validation error');
    });
  });

  describe('update', () => {
    const existingCharacter = {
      id: 'test-uuid',
      name: 'Test Character',
      level: 1,
      class: 'Warrior',
      stats: {
        health: 100,
        mana: 50,
        strength: 10,
        dexterity: 8,
        intelligence: 6,
      },
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    it('should update existing character', async () => {
      mockRedis.get.mockResolvedValue(JSON.stringify(existingCharacter));
      mockRedis.setex.mockResolvedValue('OK');

      const updateData = {
        level: 2,
        stats: {
          ...existingCharacter.stats,
          health: 120,
          mana: 60,
        },
      };

      const result = await CharacterService.update('test-uuid', updateData);

      expect(result).toMatchObject({
        ...existingCharacter,
        ...updateData,
      });
      expect(result.updatedAt).not.toEqual(existingCharacter.updatedAt);
      expect(mockRedis.setex).toHaveBeenCalled();
    });

    it('should throw error for non-existent character', async () => {
      mockRedis.get.mockResolvedValue(null);

      await expect(CharacterService.update('non-existent', { level: 2 })).rejects.toThrow(
        'Character with id non-existent not found'
      );
    });

    it('should throw error for invalid update data', async () => {
      mockRedis.get.mockResolvedValue(JSON.stringify(existingCharacter));

      const invalidUpdate = {
        level: -1, // Invalid: negative level
      };

      await expect(CharacterService.update('test-uuid', invalidUpdate)).rejects.toThrow(
        'Validation error'
      );
    });
  });

  describe('delete', () => {
    it('should delete character from cache', async () => {
      mockRedis.del.mockResolvedValue(1);

      await CharacterService.delete('test-uuid');

      expect(mockRedis.del).toHaveBeenCalledWith('character:test-uuid');
    });

    it('should not throw error if character does not exist', async () => {
      mockRedis.del.mockResolvedValue(0);

      await expect(CharacterService.delete('non-existent')).resolves.not.toThrow();
    });
  });

  describe('schema validation', () => {
    it('should validate all required fields', () => {
      const validData = {
        id: 'test-uuid',
        name: 'Test Character',
        level: 1,
        class: 'Warrior',
        stats: {
          health: 100,
          mana: 50,
          strength: 10,
          dexterity: 8,
          intelligence: 6,
        },
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const result = CharacterSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('should fail for missing required fields', () => {
      const invalidData = {
        id: 'test-uuid',
        name: 'Test Character',
        // missing level
        class: 'Warrior',
        // missing stats
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const result = CharacterSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });
  });
});
