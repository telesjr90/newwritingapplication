import { BeliefNode, BeliefRelation } from '@/features/analysis/components/decorators/types/belief';

// Base interface for all belief analysis components
interface IBeliefAnalyzer {
  analyze(beliefs: BeliefNode[], relations: BeliefRelation[]): Promise<AnalysisResult>;
  getName(): string;
  getVersion(): string;
}

interface AnalysisResult {
  insights: AnalysisInsight[];
  metadata: {
    timestamp: number;
    duration: number;
    analyzer: string;
  };
}

interface AnalysisInsight {
  type: string;
  description: string;
  confidence: number;
  evidence: any[];
}

// Base decorator class
export abstract class BeliefAnalysisDecorator implements IBeliefAnalyzer {
  protected component: IBeliefAnalyzer;

  constructor(component: IBeliefAnalyzer) {
    this.component = component;
  }

  async analyze(beliefs: BeliefNode[], relations: BeliefRelation[]): Promise<AnalysisResult> {
    return this.component.analyze(beliefs, relations);
  }

  getName(): string {
    return this.component.getName();
  }

  getVersion(): string {
    return this.component.getVersion();
  }
}

// Concrete decorators
export class PerformanceMonitoringDecorator extends BeliefAnalysisDecorator {
  async analyze(beliefs: BeliefNode[], relations: BeliefRelation[]): Promise<AnalysisResult> {
    const startTime = performance.now();
    
    try {
      const result = await this.component.analyze(beliefs, relations);
      const duration = performance.now() - startTime;

      return {
        ...result,
        metadata: {
          ...result.metadata,
          duration,
          performanceMetrics: {
            executionTime: duration,
            memoryUsage: process.memoryUsage(),
            inputSize: beliefs.length + relations.length
          }
        }
      };
    } catch (error) {
      console.error('Analysis failed:', error);
      throw error;
    }
  }
}

export class CachingDecorator extends BeliefAnalysisDecorator {
  private cache: Map<string, { result: AnalysisResult; timestamp: number }> = new Map();
  private readonly cacheDuration: number;

  constructor(component: IBeliefAnalyzer, cacheDuration: number = 5 * 60 * 1000) {
    super(component);
    this.cacheDuration = cacheDuration;
  }

  async analyze(beliefs: BeliefNode[], relations: BeliefRelation[]): Promise<AnalysisResult> {
    const cacheKey = this.generateCacheKey(beliefs, relations);
    const cachedResult = this.cache.get(cacheKey);

    if (cachedResult && this.isCacheValid(cachedResult.timestamp)) {
      return cachedResult.result;
    }

    const result = await this.component.analyze(beliefs, relations);
    this.cache.set(cacheKey, { result, timestamp: Date.now() });
    return result;
  }

  private generateCacheKey(beliefs: BeliefNode[], relations: BeliefRelation[]): string {
    return createHash('sha256')
      .update(JSON.stringify({ beliefs, relations }))
      .digest('hex');
  }

  private isCacheValid(timestamp: number): boolean {
    return Date.now() - timestamp < this.cacheDuration;
  }
}

export class ValidationDecorator extends BeliefAnalysisDecorator {
  async analyze(beliefs: BeliefNode[], relations: BeliefRelation[]): Promise<AnalysisResult> {
    this.validateInput(beliefs, relations);
    const result = await this.component.analyze(beliefs, relations);
    this.validateOutput(result);
    return result;
  }

  private validateInput(beliefs: BeliefNode[], relations: BeliefRelation[]): void {
    if (!Array.isArray(beliefs) || !Array.isArray(relations)) {
      throw new Error('Invalid input: beliefs and relations must be arrays');
    }

    beliefs.forEach(belief => {
      if (!belief.id || typeof belief.strength !== 'number') {
        throw new Error(`Invalid belief structure: ${JSON.stringify(belief)}`);
      }
    });

    relations.forEach(relation => {
      if (!relation.sourceId || !relation.targetId) {
        throw new Error(`Invalid relation structure: ${JSON.stringify(relation)}`);
      }
    });
  }

  private validateOutput(result: AnalysisResult): void {
    if (!result.insights || !Array.isArray(result.insights)) {
      throw new Error('Invalid analysis result: missing insights array');
    }

    result.insights.forEach(insight => {
      if (!insight.type || typeof insight.confidence !== 'number') {
        throw new Error(`Invalid insight structure: ${JSON.stringify(insight)}`);
      }
    });
  }
}

export class LoggingDecorator extends BeliefAnalysisDecorator {
  private readonly logPrefix: string;

  constructor(component: IBeliefAnalyzer, logPrefix: string = 'BeliefAnalysis') {
    super(component);
    this.logPrefix = logPrefix;
  }

  async analyze(beliefs: BeliefNode[], relations: BeliefRelation[]): Promise<AnalysisResult> {
    console.log(`${this.logPrefix}: Starting analysis with ${beliefs.length} beliefs and ${relations.length} relations`);
    
    try {
      const result = await this.component.analyze(beliefs, relations);
      console.log(`${this.logPrefix}: Analysis completed with ${result.insights.length} insights`);
      return result;
    } catch (error) {
      console.error(`${this.logPrefix}: Analysis failed`, error);
      throw error;
    }
  }
} 
