import { IDBPDatabase, openDB } from 'idb';

interface Character {
  id: string;
  name: string;
  documentId: string;
  aliases: string[];
  mentions: CharacterMention[];
  traits: string[];
  relationships: CharacterRelationship[];
  firstAppearance: number; // Line number
  lastAppearance: number; // Line number
}

interface CharacterMention {
  lineNumber: number;
  context: string;
  type: 'direct' | 'indirect' | 'dialogue';
}

interface CharacterRelationship {
  targetCharacterId: string;
  type: string;
  strength: number; // 0-1
  evidence: string[];
}

const DB_NAME = 'writing-assistant-characters-db';
const DB_VERSION = 1;
const CHARACTERS_STORE = 'characters';

class CharacterDetectionService {
  private db: IDBPDatabase | null = null;

  async initialize(): Promise<void> {
    this.db = await openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(CHARACTERS_STORE)) {
          const store = db.createObjectStore(CHARACTERS_STORE, { keyPath: 'id' });
          store.createIndex('documentId', 'documentId');
          store.createIndex('name', 'name');
        }
      },
    });
  }

  private generateCharacterId(documentId: string, name: string): string {
    return `${documentId}_character_${name.toLowerCase().replace(/[^a-z0-9]/g, '_')}`;
  }

  private extractCharacterMentions(text: string): Map<string, CharacterMention[]> {
    const mentions = new Map<string, CharacterMention[]>();
    const lines = text.split('\n');

    // Basic name detection regex
    const namePattern = /\b[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*\b/g;

    lines.forEach((line, index) => {
      const lineNumber = index + 1;
      const names = line.match(namePattern) || [];

      names.forEach(name => {
        const existing = mentions.get(name) || [];
        const mention: CharacterMention = {
          lineNumber,
          context: line,
          type: line.includes('"') ? 'dialogue' : 'direct',
        };
        mentions.set(name, [...existing, mention]);
      });
    });

    return mentions;
  }

  private inferRelationships(characters: Character[]): CharacterRelationship[] {
    const relationships: CharacterRelationship[] = [];

    characters.forEach((char1, i) => {
      characters.slice(i + 1).forEach(char2 => {
        // Find scenes where both characters appear
        const commonScenes = char1.mentions.filter(mention1 =>
          char2.mentions.some(mention2 =>
            Math.abs(mention2.lineNumber - mention1.lineNumber) < 10
          )
        );

        if (commonScenes.length > 0) {
          relationships.push({
            targetCharacterId: char2.id,
            type: 'appears_with',
            strength: Math.min(commonScenes.length / 10, 1), // Normalize to 0-1
            evidence: commonScenes.map(scene => scene.context),
          });
        }
      });
    });

    return relationships;
  }

  async analyzeDocument(documentId: string, content: string): Promise<Character[]> {
    if (!this.db) {await this.initialize();}

    // Extract character mentions
    const characterMentions = this.extractCharacterMentions(content);
    const characters: Character[] = [];

    // Create character objects
    for (const [name, mentions] of characterMentions.entries()) {
      const id = this.generateCharacterId(documentId, name);
      const character: Character = {
        id,
        name,
        documentId,
        aliases: [],
        mentions,
        traits: [], // To be implemented with NLP
        relationships: [],
        firstAppearance: Math.min(...mentions.map(m => m.lineNumber)),
        lastAppearance: Math.max(...mentions.map(m => m.lineNumber)),
      };
      characters.push(character);
    }

    // Infer relationships between characters
    characters.forEach(char => {
      char.relationships = this.inferRelationships([char, ...characters]);
    });

    // Save to database
    await Promise.all(
      characters.map(character => this.db!.put(CHARACTERS_STORE, character))
    );

    return characters;
  }

  async getCharacters(documentId: string): Promise<Character[]> {
    if (!this.db) {await this.initialize();}
    return this.db!.getAllFromIndex(CHARACTERS_STORE, 'documentId', documentId);
  }

  async getCharacter(id: string): Promise<Character | undefined> {
    if (!this.db) {await this.initialize();}
    return this.db!.get(CHARACTERS_STORE, id);
  }

  async deleteCharacters(documentId: string): Promise<void> {
    if (!this.db) {await this.initialize();}
    const characters = await this.getCharacters(documentId);
    await Promise.all(
      characters.map(char => this.db!.delete(CHARACTERS_STORE, char.id))
    );
  }

  async updateCharacter(character: Character): Promise<void> {
    if (!this.db) {await this.initialize();}
    await this.db!.put(CHARACTERS_STORE, character);
  }
}

export const characterDetection = new CharacterDetectionService();
export type { Character, CharacterMention, CharacterRelationship };

