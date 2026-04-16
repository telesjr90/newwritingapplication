import { IDBPDatabase, openDB } from 'idb';
import { Character, Relationship } from '@/services/types/character';

const DB_NAME = 'character-mapping-db';
const DB_VERSION = 1;

interface CharacterDB {
  characters: Character;
  relationships: Relationship;
}

class CharacterService {
  private db: IDBPDatabase<CharacterDB> | null = null;

  async initialize(): Promise<void> {
    this.db = await openDB<CharacterDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        // Create stores
        if (!db.objectStoreNames.contains('characters')) {
          const characterStore = db.createObjectStore('characters', {
            keyPath: 'id',
          });
          characterStore.createIndex('name', 'name', { unique: false });
          characterStore.createIndex('updatedAt', 'updatedAt', {
            unique: false,
          });
        }

        if (!db.objectStoreNames.contains('relationships')) {
          const relationshipStore = db.createObjectStore('relationships', {
            keyPath: ['sourceId', 'targetId'],
          });
          relationshipStore.createIndex('type', 'type', { unique: false });
          relationshipStore.createIndex('strength', 'strength', {
            unique: false,
          });
        }
      },
    });
  }

  async createCharacter(
    character: Omit<Character, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<Character> {
    if (!this.db) {await this.initialize();}

    const timestamp = Date.now();
    const newCharacter: Character = {
      ...character,
      id: crypto.randomUUID(),
      createdAt: timestamp,
      updatedAt: timestamp,
    };

    await this.db!.put('characters', newCharacter);
    return newCharacter;
  }

  async updateCharacter(
    id: string,
    updates: Partial<Character>
  ): Promise<Character> {
    if (!this.db) {await this.initialize();}

    const character = await this.getCharacter(id);
    if (!character) {throw new Error(`Character with id ${id} not found`);}

    const updatedCharacter: Character = {
      ...character,
      ...updates,
      id,
      updatedAt: Date.now(),
    };

    await this.db!.put('characters', updatedCharacter);
    return updatedCharacter;
  }

  async getCharacter(id: string): Promise<Character | undefined> {
    if (!this.db) {await this.initialize();}
    return this.db!.get('characters', id);
  }

  async getAllCharacters(): Promise<Character[]> {
    if (!this.db) {await this.initialize();}
    return this.db!.getAll('characters');
  }

  async deleteCharacter(id: string): Promise<void> {
    if (!this.db) {await this.initialize();}
    await this.db!.delete('characters', id);
  }

  async createRelationship(
    sourceId: string,
    relationship: Relationship
  ): Promise<void> {
    if (!this.db) {await this.initialize();}

    const character = await this.getCharacter(sourceId);
    if (!character) {throw new Error(`Character with id ${sourceId} not found`);}

    character.relationships = [...character.relationships, relationship];
    await this.updateCharacter(sourceId, character);
  }

  async updateRelationship(
    sourceId: string,
    targetId: string,
    updates: Partial<Relationship>
  ): Promise<void> {
    if (!this.db) {await this.initialize();}

    const character = await this.getCharacter(sourceId);
    if (!character) {throw new Error(`Character with id ${sourceId} not found`);}

    const relationshipIndex = character.relationships.findIndex(
      r => r.targetId === targetId
    );
    if (relationshipIndex === -1) {
      throw new Error(
        `Relationship between ${sourceId} and ${targetId} not found`
      );
    }

    character.relationships[relationshipIndex] = {
      ...character.relationships[relationshipIndex],
      ...updates,
    };

    await this.updateCharacter(sourceId, character);
  }

  async deleteRelationship(sourceId: string, targetId: string): Promise<void> {
    if (!this.db) {await this.initialize();}

    const character = await this.getCharacter(sourceId);
    if (!character) {throw new Error(`Character with id ${sourceId} not found`);}

    character.relationships = character.relationships.filter(
      r => r.targetId !== targetId
    );
    await this.updateCharacter(sourceId, character);
  }

  // Helper method to get all relationships for visualization
  async getRelationshipNetwork(): Promise<{
    nodes: Array<{ id: string; label: string }>;
    edges: Array<{ from: string; to: string; strength: number; type: string }>;
  }> {
    const characters = await this.getAllCharacters();

    const nodes = characters.map(char => ({
      id: char.id,
      label: char.name,
    }));

    const edges = characters.flatMap(char =>
      char.relationships.map(rel => ({
        from: char.id,
        to: rel.targetId,
        strength: rel.strength,
        type: rel.type,
      }))
    );

    return { nodes, edges };
  }
}

export const characterService = new CharacterService();
