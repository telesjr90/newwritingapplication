import { Character, Relationship } from '@/features/characters/types/character';
import { OpenAPIRegistry } from '@asteasolutions/zod-to-openapi';
import { rateLimit } from 'express-rate-limit';
import { Redis } from 'ioredis';
import { z } from 'zod';

// Character Schema Definition
export const CharacterSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(2).max(50),
  level: z.number().int().min(1).max(100),
  class: z.string(),
  stats: z.object({
    health: z.number().int().positive(),
    mana: z.number().int().positive(),
    strength: z.number().int().positive(),
    dexterity: z.number().int().positive(),
    intelligence: z.number().int().positive(),
  }),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type Character = z.infer<typeof CharacterSchema>;

// Redis Configuration
const redis = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  password: process.env.REDIS_PASSWORD,
});

// Rate Limiting Configuration
export const characterRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
});

// OpenAPI Registry
const registry = new OpenAPIRegistry();
registry.register('Character', CharacterSchema);

export class CharacterService {
  private static CACHE_TTL = 3600; // 1 hour in seconds

  static async create(
    characterData: Omit<Character, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<Character> {
    try {
      const validatedData = CharacterSchema.parse({
        ...characterData,
        id: crypto.randomUUID(),
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      // Store in Redis cache
      await redis.setex(
        `character:${validatedData.id}`,
        this.CACHE_TTL,
        JSON.stringify(validatedData)
      );

      return validatedData;
    } catch (error) {
      if (error instanceof z.ZodError) {
        throw new Error(`Validation error: ${error.errors.map(e => e.message).join(', ')}`);
      }
      throw error;
    }
  }

  static async get(id: string): Promise<Character | null> {
    try {
      // Try to get from cache first
      const cached = await redis.get(`character:${id}`);
      if (cached) {
        return CharacterSchema.parse(JSON.parse(cached));
      }

      // If not in cache, return null (in real implementation, would fetch from database)
      return null;
    } catch (error) {
      if (error instanceof z.ZodError) {
        throw new Error(`Validation error: ${error.errors.map(e => e.message).join(', ')}`);
      }
      throw error;
    }
  }

  static async update(
    id: string,
    characterData: Partial<Omit<Character, 'id' | 'createdAt' | 'updatedAt'>>
  ): Promise<Character> {
    try {
      const existing = await this.get(id);
      if (!existing) {
        throw new Error(`Character with id ${id} not found`);
      }

      const updated = CharacterSchema.parse({
        ...existing,
        ...characterData,
        updatedAt: new Date(),
      });

      // Update cache
      await redis.setex(`character:${id}`, this.CACHE_TTL, JSON.stringify(updated));

      return updated;
    } catch (error) {
      if (error instanceof z.ZodError) {
        throw new Error(`Validation error: ${error.errors.map(e => e.message).join(', ')}`);
      }
      throw error;
    }
  }

  static async delete(id: string): Promise<void> {
    await redis.del(`character:${id}`);
  }

  public async getAllCharacters(): Promise<Character[]> {
    // TODO: Implement actual API call
    return [];
  }

  public async getRelationshipNetwork(): Promise<{
    nodes: Array<{ id: string; label: string }>;
    edges: Array<{ from: string; to: string; strength: number; type: string }>;
  }> {
    // TODO: Implement actual API call
    return {
      nodes: [],
      edges: [],
    };
  }

  public async createCharacter(
    character: Omit<Character, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<void> {
    // TODO: Implement actual API call
  }

  public async updateCharacter(id: string, updates: Partial<Character>): Promise<void> {
    // TODO: Implement actual API call
  }

  public async deleteCharacter(id: string): Promise<void> {
    // TODO: Implement actual API call
  }

  public async createRelationship(sourceId: string, relationship: Relationship): Promise<void> {
    // TODO: Implement actual API call
  }

  public async updateRelationship(
    sourceId: string,
    targetId: string,
    updates: Partial<Relationship>
  ): Promise<void> {
    // TODO: Implement actual API call
  }

  public async deleteRelationship(sourceId: string, targetId: string): Promise<void> {
    // TODO: Implement actual API call
  }
}

// Export OpenAPI specification
export const openApiSpec = registry.registerPath({
  method: 'post',
  path: '/characters',
  description: 'Create a new character',
  request: {
    body: {
      content: {
        'application/json': {
          schema: CharacterSchema.omit({ id: true, createdAt: true, updatedAt: true }),
        },
      },
    },
  },
  responses: {
    201: {
      description: 'Character created successfully',
      content: {
        'application/json': {
          schema: CharacterSchema,
        },
      },
    },
  },
});
