interface LoadBalancerConfig {
  strategy: 'round-robin' | 'least-connections' | 'weighted' | 'adaptive';
  maxWorkers: number;
  healthCheckInterval: number;
  failureThreshold: number;
  recoveryInterval: number;
}

interface WorkerStats {
  id: string;
  active: boolean;
  connections: number;
  lastResponse: number;
  avgResponseTime: number;
  errorRate: number;
  load: number;
  weight: number;
}

export class LoadBalancer {
  private config: LoadBalancerConfig;
  private workers: Map<string, Worker>;
  private stats: Map<string, WorkerStats>;
  private healthCheckInterval: NodeJS.Timer | null = null;
  private currentWorkerIndex: number = 0;

  constructor(config: Partial<LoadBalancerConfig> = {}) {
    this.config = {
      strategy: 'adaptive',
      maxWorkers: navigator.hardwareConcurrency || 4,
      healthCheckInterval: 30000, // 30 seconds
      failureThreshold: 0.1, // 10% error rate
      recoveryInterval: 300000, // 5 minutes
      ...config
    };

    this.workers = new Map();
    this.stats = new Map();
    this.initialize();
  }

  private initialize(): void {
    this.initializeWorkers();
    this.startHealthChecks();
  }

  private initializeWorkers(): void {
    for (let i = 0; i < this.config.maxWorkers; i++) {
      this.addWorker();
    }
  }

  private addWorker(): void {
    const id = `worker-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const worker = new Worker('path/to/worker.js');
    
    worker.onmessage = (event) => this.handleWorkerMessage(id, event);
    worker.onerror = (error) => this.handleWorkerError(id, error);

    this.workers.set(id, worker);
    this.stats.set(id, {
      id,
      active: true,
      connections: 0,
      lastResponse: Date.now(),
      avgResponseTime: 0,
      errorRate: 0,
      load: 0,
      weight: 1
    });
  }

  async dispatch<T>(task: any): Promise<T> {
    const workerId = await this.selectWorker();
    if (!workerId) {
      throw new Error('No available workers');
    }

    const worker = this.workers.get(workerId)!;
    const stats = this.stats.get(workerId)!;

    stats.connections++;
    const startTime = Date.now();

    try {
      const result = await this.executeTask(worker, task);
      this.updateStats(workerId, Date.now() - startTime, true);
      return result;
    } catch (error) {
      this.updateStats(workerId, Date.now() - startTime, false);
      throw error;
    } finally {
      stats.connections--;
    }
  }

  private async selectWorker(): Promise<string | null> {
    const availableWorkers = Array.from(this.stats.entries())
      .filter(([_, stats]) => stats.active);

    if (availableWorkers.length === 0) {return null;}

    switch (this.config.strategy) {
      case 'round-robin':
        return this.selectRoundRobin(availableWorkers);
      case 'least-connections':
        return this.selectLeastConnections(availableWorkers);
      case 'weighted':
        return this.selectWeighted(availableWorkers);
      case 'adaptive':
        return this.selectAdaptive(availableWorkers);
      default:
        return availableWorkers[0][0];
    }
  }

  private selectRoundRobin(workers: [string, WorkerStats][]): string {
    const worker = workers[this.currentWorkerIndex];
    this.currentWorkerIndex = (this.currentWorkerIndex + 1) % workers.length;
    return worker[0];
  }

  private selectLeastConnections(workers: [string, WorkerStats][]): string {
    return workers.reduce((min, curr) => 
      curr[1].connections < min[1].connections ? curr : min
    )[0];
  }

  private selectWeighted(workers: [string, WorkerStats][]): string {
    const totalWeight = workers.reduce((sum, [_, stats]) => 
      sum + stats.weight, 0
    );
    let random = Math.random() * totalWeight;
    
    for (const [id, stats] of workers) {
      random -= stats.weight;
      if (random <= 0) {return id;}
    }
    
    return workers[0][0];
  }

  private selectAdaptive(workers: [string, WorkerStats][]): string {
    return workers.reduce((best, curr) => {
      const score = this.calculateAdaptiveScore(curr[1]);
      const bestScore = this.calculateAdaptiveScore(best[1]);
      return score > bestScore ? curr : best;
    })[0];
  }

  private calculateAdaptiveScore(stats: WorkerStats): number {
    return (
      (1 - stats.errorRate) *
      (1 - stats.load) *
      (1 / (stats.avgResponseTime + 1)) *
      stats.weight
    );
  }

  private async executeTask(worker: Worker, task: any): Promise<any> {
    return new Promise((resolve, reject) => {
      const messageId = Date.now().toString();
      
      const timeout = setTimeout(() => {
        reject(new Error('Worker timeout'));
      }, 30000);

      const handler = (event: MessageEvent) => {
        if (event.data.id === messageId) {
          clearTimeout(timeout);
          worker.removeEventListener('message', handler);
          resolve(event.data.result);
        }
      };

      worker.addEventListener('message', handler);
      worker.postMessage({ id: messageId, task });
    });
  }

  private updateStats(
    workerId: string,
    responseTime: number,
    success: boolean
  ): void {
    const stats = this.stats.get(workerId)!;
    
    // Update average response time
    stats.avgResponseTime = (stats.avgResponseTime * 0.9) + (responseTime * 0.1);
    
    // Update error rate
    stats.errorRate = stats.errorRate * 0.9 + (!success ? 0.1 : 0);
    
    // Update last response time
    stats.lastResponse = Date.now();
    
    // Update load
    stats.load = stats.connections / this.config.maxWorkers;

    // Check if worker should be marked as inactive
    if (stats.errorRate > this.config.failureThreshold) {
      stats.active = false;
      setTimeout(() => {
        stats.active = true;
        stats.errorRate = 0;
      }, this.config.recoveryInterval);
    }
  }

  private startHealthChecks(): void {
    this.healthCheckInterval = setInterval(() => {
      this.performHealthChecks();
    }, this.config.healthCheckInterval);
  }

  private async performHealthChecks(): Promise<void> {
    for (const [id, worker] of this.workers) {
      try {
        await this.executeTask(worker, { type: 'health-check' });
        this.updateStats(id, 0, true);
      } catch (error) {
        this.updateStats(id, 0, false);
      }
    }
  }

  getWorkerStats(): Map<string, WorkerStats> {
    return new Map(this.stats);
  }

  setWorkerWeight(workerId: string, weight: number): void {
    const stats = this.stats.get(workerId);
    if (stats) {
      stats.weight = Math.max(0, weight);
    }
  }

  dispose(): void {
    if (this.healthCheckInterval) {
      clearInterval(this.healthCheckInterval);
      this.healthCheckInterval = null;
    }

    this.workers.forEach(worker => worker.terminate());
    this.workers.clear();
    this.stats.clear();
  }
} 