import { EventEmitter } from 'events';

export interface ModelConfig {
  name: string;
  version: string;
  type: 'classification' | 'generation' | 'embedding' | 'custom';
  framework: 'tensorflow' | 'pytorch' | 'custom';
  parameters: Record<string, any>;
  metadata: {
    description: string;
    createdAt: Date;
    updatedAt: Date;
    author: string;
    tags: string[];
  };
}

export interface ModelMetrics {
  accuracy: number;
  latency: number;
  throughput: number;
  errorRate: number;
  resourceUsage: {
    cpu: number;
    memory: number;
    gpu?: number;
  };
}

export interface TrainingConfig {
  batchSize: number;
  epochs: number;
  learningRate: number;
  optimizer: string;
  validationSplit: number;
  earlyStoppingPatience: number;
  checkpointInterval: number;
}

export interface ModelVersion {
  id: string;
  modelId: string;
  version: string;
  config: ModelConfig;
  metrics: ModelMetrics;
  status: 'training' | 'deployed' | 'archived';
  createdAt: Date;
  deployedAt?: Date;
  artifacts: {
    modelPath: string;
    checkpointPath?: string;
    configPath: string;
  };
}

export class ModelManager extends EventEmitter {
  private static instance: ModelManager;
  private models: Map<string, ModelVersion[]> = new Map();
  private activeVersions: Map<string, string> = new Map(); // modelId -> versionId

  private constructor() {
    super();
  }

  public static getInstance(): ModelManager {
    if (!ModelManager.instance) {
      ModelManager.instance = new ModelManager();
    }
    return ModelManager.instance;
  }

  public async registerModel(config: ModelConfig): Promise<string> {
    const modelId = `model-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const version: ModelVersion = {
      id: `version-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      modelId,
      version: '1.0.0',
      config,
      metrics: {
        accuracy: 0,
        latency: 0,
        throughput: 0,
        errorRate: 0,
        resourceUsage: {
          cpu: 0,
          memory: 0
        }
      },
      status: 'training',
      createdAt: new Date(),
      artifacts: {
        modelPath: `models/${modelId}/1.0.0/model`,
        configPath: `models/${modelId}/1.0.0/config.json`
      }
    };

    this.models.set(modelId, [version]);
    this.emit('modelRegistered', { modelId, version });
    return modelId;
  }

  public async deployVersion(modelId: string, versionId: string): Promise<void> {
    const versions = this.models.get(modelId);
    if (!versions) {
      throw new Error(`Model ${modelId} not found`);
    }

    const version = versions.find(v => v.id === versionId);
    if (!version) {
      throw new Error(`Version ${versionId} not found for model ${modelId}`);
    }

    // Update status
    version.status = 'deployed';
    version.deployedAt = new Date();
    this.activeVersions.set(modelId, versionId);

    this.emit('versionDeployed', { modelId, versionId });
  }

  public async updateMetrics(
    modelId: string,
    versionId: string,
    metrics: Partial<ModelMetrics>
  ): Promise<void> {
    const versions = this.models.get(modelId);
    if (!versions) {
      throw new Error(`Model ${modelId} not found`);
    }

    const version = versions.find(v => v.id === versionId);
    if (!version) {
      throw new Error(`Version ${versionId} not found for model ${modelId}`);
    }

    version.metrics = {
      ...version.metrics,
      ...metrics
    };

    this.emit('metricsUpdated', { modelId, versionId, metrics });
  }

  public async createNewVersion(
    modelId: string,
    config: Partial<ModelConfig>
  ): Promise<string> {
    const versions = this.models.get(modelId);
    if (!versions) {
      throw new Error(`Model ${modelId} not found`);
    }

    const latestVersion = versions[versions.length - 1];
    const newVersion: ModelVersion = {
      id: `version-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      modelId,
      version: this.incrementVersion(latestVersion.version),
      config: {
        ...latestVersion.config,
        ...config,
        metadata: {
          ...latestVersion.config.metadata,
          updatedAt: new Date()
        }
      },
      metrics: {
        accuracy: 0,
        latency: 0,
        throughput: 0,
        errorRate: 0,
        resourceUsage: {
          cpu: 0,
          memory: 0
        }
      },
      status: 'training',
      createdAt: new Date(),
      artifacts: {
        modelPath: `models/${modelId}/${this.incrementVersion(latestVersion.version)}/model`,
        configPath: `models/${modelId}/${this.incrementVersion(latestVersion.version)}/config.json`
      }
    };

    versions.push(newVersion);
    this.models.set(modelId, versions);
    this.emit('versionCreated', { modelId, version: newVersion });
    return newVersion.id;
  }

  public async archiveVersion(modelId: string, versionId: string): Promise<void> {
    const versions = this.models.get(modelId);
    if (!versions) {
      throw new Error(`Model ${modelId} not found`);
    }

    const version = versions.find(v => v.id === versionId);
    if (!version) {
      throw new Error(`Version ${versionId} not found for model ${modelId}`);
    }

    version.status = 'archived';
    this.emit('versionArchived', { modelId, versionId });
  }

  public getModel(modelId: string): ModelVersion[] | undefined {
    return this.models.get(modelId);
  }

  public getActiveVersion(modelId: string): ModelVersion | undefined {
    const versions = this.models.get(modelId);
    if (!versions) {
      return undefined;
    }

    const activeVersionId = this.activeVersions.get(modelId);
    if (!activeVersionId) {
      return undefined;
    }

    return versions.find(v => v.id === activeVersionId);
  }

  public getAllModels(): Map<string, ModelVersion[]> {
    return new Map(this.models);
  }

  private incrementVersion(version: string): string {
    const [major, minor, patch] = version.split('.').map(Number);
    return `${major}.${minor}.${patch + 1}`;
  }

  public generateModelReport(modelId: string): string {
    const versions = this.models.get(modelId);
    if (!versions) {
      throw new Error(`Model ${modelId} not found`);
    }

    const activeVersion = this.getActiveVersion(modelId);
    const report = {
      modelId,
      totalVersions: versions.length,
      activeVersion: activeVersion ? {
        id: activeVersion.id,
        version: activeVersion.version,
        deployedAt: activeVersion.deployedAt,
        metrics: activeVersion.metrics
      } : null,
      versions: versions.map(v => ({
        id: v.id,
        version: v.version,
        status: v.status,
        createdAt: v.createdAt,
        metrics: v.metrics
      })),
      generatedAt: new Date()
    };

    return JSON.stringify(report, null, 2);
  }
} 