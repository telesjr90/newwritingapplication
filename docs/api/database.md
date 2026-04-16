# Database API

## Overview

The Database API provides a type-safe interface for managing character analysis data using SQLite. It includes models for projects, characters, relationships, and analysis results.

## Models

### Project

```typescript
interface Project {
  id: string;
  name: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

class ProjectModel {
  static async create(data: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>): Promise<Project>;
  static async findById(id: string): Promise<Project | null>;
  static async update(id: string, data: Partial<Project>): Promise<Project>;
  static async delete(id: string): Promise<void>;
  static async list(options?: ListOptions): Promise<Project[]>;
}
```

### Character

```typescript
interface Character {
  id: string;
  projectId: string;
  name: string;
  archetype?: string;
  confidence: number;
  traits: string[];
  createdAt: Date;
  updatedAt: Date;
}

class CharacterModel {
  static async create(data: Omit<Character, 'id' | 'createdAt' | 'updatedAt'>): Promise<Character>;
  static async findById(id: string): Promise<Character | null>;
  static async findByProject(projectId: string): Promise<Character[]>;
  static async update(id: string, data: Partial<Character>): Promise<Character>;
  static async delete(id: string): Promise<void>;
}
```

### Relationship

```typescript
interface Relationship {
  id: string;
  sourceId: string;
  targetId: string;
  type: string;
  strength: number;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

class RelationshipModel {
  static async create(data: Omit<Relationship, 'id' | 'createdAt' | 'updatedAt'>): Promise<Relationship>;
  static async findByCharacter(characterId: string): Promise<Relationship[]>;
  static async update(id: string, data: Partial<Relationship>): Promise<Relationship>;
  static async delete(id: string): Promise<void>;
}
```

## Database Connection

```typescript
class DatabaseConnection {
  static async initialize(): Promise<void>;
  static async close(): Promise<void>;
  static async transaction<T>(callback: (trx: Transaction) => Promise<T>): Promise<T>;
}
```

## Examples

### Creating a Project with Characters

```typescript
import { DatabaseConnection, ProjectModel, CharacterModel } from '@character-analysis/core';

// Initialize database
await DatabaseConnection.initialize();

// Create project
const project = await ProjectModel.create({
  name: 'My Story Analysis',
  description: 'Character analysis for my novel',
});

// Add characters
const character1 = await CharacterModel.create({
  projectId: project.id,
  name: 'John Smith',
  archetype: 'Protagonist',
  confidence: 0.95,
  traits: ['brave', 'determined'],
});

const character2 = await CharacterModel.create({
  projectId: project.id,
  name: 'Jane Doe',
  archetype: 'Mentor',
  confidence: 0.88,
  traits: ['wise', 'mysterious'],
});
```

### Managing Relationships

```typescript
import { RelationshipModel } from '@character-analysis/core';

// Create relationship
const relationship = await RelationshipModel.create({
  sourceId: character1.id,
  targetId: character2.id,
  type: 'mentor',
  strength: 0.85,
  description: 'Jane mentors John in his journey',
});

// Get all relationships for a character
const relationships = await RelationshipModel.findByCharacter(character1.id);
```

## Migrations

The database schema is versioned and migrations are handled automatically:

```typescript
import { DatabaseMigration } from '@character-analysis/core';

// Check current version
const version = await DatabaseMigration.getCurrentVersion();

// Run migrations
await DatabaseMigration.migrate();
```

## Error Handling

```typescript
import { DatabaseError, ValidationError } from '@character-analysis/core';

try {
  await ProjectModel.create({ /* ... */ });
} catch (error) {
  if (error instanceof DatabaseError) {
    // Handle database-specific errors
  } else if (error instanceof ValidationError) {
    // Handle validation errors
  }
}
```

## Performance Optimization

- Use transactions for batch operations
- Index frequently queried fields
- Implement pagination for large result sets
- Cache frequently accessed data

## Security Considerations

- All user input is sanitized
- Prepared statements prevent SQL injection
- Access control is enforced at the model level
- Sensitive data is encrypted at rest 