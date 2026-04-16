import { readFile } from 'fs/promises';
import { join } from 'path';
import { createLogger } from '@/utils/logger';

const logger = createLogger('dramatica:dataLoader');

export interface DramaticaData {
  domains: {
    [key: string]: {
      description: string;
      characteristics: string[];
      examples: string[];
    };
  };
  archetypes: {
    [key: string]: {
      description: string;
      traits: string[];
      functions: string[];
      relationships: {
        [key: string]: string;
      };
    };
  };
  themes: {
    [key: string]: {
      description: string;
      variations: string[];
      counterpoints: string[];
      examples: string[];
    };
  };
  patterns: {
    goals: {
      [key: string]: {
        description: string;
        indicators: string[];
        components: {
          requirements: string[];
          consequences: string[];
          costs: string[];
          dividends: string[];
        };
      };
    };
    throughlines: string[];
    journeys: {
      [key: string]: {
        stages: string[];
        signposts: string[];
      };
    };
  };
}

export class DramaticaDataLoader {
  private static instance: DramaticaDataLoader;
  private data: DramaticaData | null = null;
  private dataPath: string;

  private constructor() {
    this.dataPath = join(__dirname, '../../dramatica_JSON/data.json');
  }

  public static getInstance(): DramaticaDataLoader {
    if (!DramaticaDataLoader.instance) {
      DramaticaDataLoader.instance = new DramaticaDataLoader();
    }
    return DramaticaDataLoader.instance;
  }

  public async loadData(): Promise<DramaticaData> {
    try {
      if (this.data) {
        return this.data;
      }

      logger.info('Loading Dramatica data from JSON');
      const jsonData = await readFile(this.dataPath, 'utf-8');
      const parsedData = JSON.parse(jsonData) as DramaticaData;
      
      this.validateData(parsedData);
      this.data = parsedData;
      logger.info('Dramatica data loaded successfully');
      
      return parsedData;
    } catch (error) {
      logger.error('Failed to load Dramatica data', { error });
      throw new Error('Failed to load Dramatica data: ' + (error as Error).message);
    }
  }

  private validateData(data: DramaticaData): void {
    const requiredSections = ['domains', 'archetypes', 'themes', 'patterns'];
    const missingKeys = requiredSections.filter(key => !(key in data));

    if (missingKeys.length > 0) {
      throw new Error(`Missing required sections in Dramatica data: ${missingKeys.join(', ')}`);
    }

    // Validate domains
    if (!Object.keys(data.domains).length) {
      throw new Error('Domains section is empty');
    }

    // Validate archetypes
    if (!Object.keys(data.archetypes).length) {
      throw new Error('Archetypes section is empty');
    }

    // Validate themes
    if (!Object.keys(data.themes).length) {
      throw new Error('Themes section is empty');
    }

    // Validate patterns
    if (!data.patterns.goals || !Object.keys(data.patterns.goals).length) {
      throw new Error('Patterns section is missing goals or goals are empty');
    }
  }

  public getDomainData(domain: string): DramaticaData['domains'][string] | undefined {
    if (!this.data) {
      throw new Error('Data not loaded');
    }
    return this.data.domains[domain];
  }

  public getArchetypeData(archetype: string): DramaticaData['archetypes'][string] | undefined {
    if (!this.data) {
      throw new Error('Data not loaded');
    }
    return this.data.archetypes[archetype];
  }

  public getThemeData(theme: string): DramaticaData['themes'][string] | undefined {
    if (!this.data) {
      throw new Error('Data not loaded');
    }
    return this.data.themes[theme];
  }

  public getPatternData(): DramaticaData['patterns'] {
    if (!this.data) {
      throw new Error('Data not loaded');
    }
    return this.data.patterns;
  }
} 