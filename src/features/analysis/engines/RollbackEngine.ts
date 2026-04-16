import { RollbackConfig, RollbackProcedure, RollbackTrigger } from '../config/rollbackConfig';

export interface RollbackEvent {
  type:
    | 'trigger_activated'
    | 'procedure_started'
    | 'procedure_completed'
    | 'procedure_failed'
    | 'rollback_completed'
    | 'error';
  trigger?: string;
  procedure?: string;
  message?: string;
  error?: Error;
  timestamp: number;
}

export interface RollbackResults {
  triggeredBy: string[];
  procedures: {
    [key: string]: {
      status: 'completed' | 'failed' | 'pending' | 'skipped';
      startTime: number;
      endTime?: number;
      duration?: number;
      error?: string;
      retries: number;
    };
  };
  metadata: {
    startTime: number;
    endTime?: number;
    totalDuration?: number;
    success: boolean;
    automaticRollback: boolean;
  };
}

export class RollbackEngine {
  private results: RollbackResults;
  private activeProcedures: Set<string> = new Set();
  private retryCount: Map<string, number> = new Map();

  constructor(private config: RollbackConfig, private onEvent: (event: RollbackEvent) => void) {
    this.results = {
      triggeredBy: [],
      procedures: {},
      metadata: {
        startTime: 0,
        success: false,
        automaticRollback: config.options.automaticRollback,
      },
    };
  }

  async evaluateTriggers(metrics: Record<string, number | string>): Promise<boolean> {
    const triggeredConditions: string[] = [];

    for (const trigger of this.config.triggers) {
      if (this.evaluateTriggerCondition(trigger, metrics)) {
        triggeredConditions.push(trigger.id);
        this.emitEvent('trigger_activated', trigger.id);
      }
    }

    if (triggeredConditions.length > 0) {
      this.results.triggeredBy = triggeredConditions;
      return this.shouldInitiateRollback(triggeredConditions);
    }

    return false;
  }

  private evaluateTriggerCondition(
    trigger: RollbackTrigger,
    metrics: Record<string, number | string>
  ): boolean {
    switch (trigger.id) {
      case 'test_coverage':
        return typeof metrics.coverage === 'number' && metrics.coverage < trigger.threshold;
      case 'performance_regression':
        return typeof metrics.regression === 'number' && metrics.regression > trigger.threshold;
      case 'security_findings':
        return metrics.severity === 'critical';
      default:
        return false;
    }
  }

  private shouldInitiateRollback(triggeredConditions: string[]): boolean {
    if (!this.config.options.automaticRollback) {
      return false;
    }

    if (this.config.options.requireAllTriggers) {
      return triggeredConditions.length === this.config.triggers.length;
    }

    return triggeredConditions.some(id => {
      const trigger = this.config.triggers.find(t => t.id === id);
      return trigger?.priority === 'critical';
    });
  }

  async executeRollback(): Promise<RollbackResults> {
    this.results.metadata.startTime = performance.now();

    try {
      const sortedProcedures = this.sortProceduresByPriority();

      for (const procedure of sortedProcedures) {
        this.results.procedures[procedure.id] = {
          status: 'pending',
          startTime: performance.now(),
          retries: 0,
        };

        if (procedure.requiresApproval && !(await this.requestApproval(procedure))) {
          this.results.procedures[procedure.id].status = 'skipped';
          continue;
        }

        await this.executeProcedure(procedure);
      }

      this.results.metadata.endTime = performance.now();
      this.results.metadata.totalDuration =
        this.results.metadata.endTime - this.results.metadata.startTime;
      this.results.metadata.success = Object.values(this.results.procedures).every(
        p => p.status === 'completed' || p.status === 'skipped'
      );

      this.emitEvent('rollback_completed');
      return this.results;
    } catch (error) {
      this.handleError(error);
      throw error;
    }
  }

  private async executeProcedure(procedure: RollbackProcedure): Promise<void> {
    if (this.activeProcedures.has(procedure.id)) return;

    this.activeProcedures.add(procedure.id);
    this.emitEvent('procedure_started', undefined, procedure.id);

    try {
      await this.executeProcedureWithRetry(procedure);

      this.results.procedures[procedure.id].status = 'completed';
      this.results.procedures[procedure.id].endTime = performance.now();
      this.results.procedures[procedure.id].duration =
        this.results.procedures[procedure.id].endTime -
        this.results.procedures[procedure.id].startTime;

      this.emitEvent('procedure_completed', undefined, procedure.id);
    } catch (error) {
      this.handleProcedureError(error, procedure);
      throw error;
    } finally {
      this.activeProcedures.delete(procedure.id);
    }
  }

  private async executeProcedureWithRetry(procedure: RollbackProcedure): Promise<void> {
    const maxRetries = this.config.options.maxRetries;
    const retryDelay = this.config.options.retryDelay;
    let retries = 0;

    while (retries < maxRetries) {
      try {
        await this.executeProcedureImplementation(procedure);
        return;
      } catch (error) {
        retries++;
        this.results.procedures[procedure.id].retries = retries;

        if (retries === maxRetries) {
          throw error;
        }

        await new Promise(resolve => setTimeout(resolve, retryDelay));
      }
    }
  }

  private async executeProcedureImplementation(procedure: RollbackProcedure): Promise<void> {
    // This method should be overridden or injected with specific procedure implementations
    switch (procedure.id) {
      case 'git_revert':
        await this.executeGitRevert();
        break;
      case 'db_restore':
        await this.executeDatabaseRestore();
        break;
      case 'feature_flag':
        await this.executeFeatureFlagDisable();
        break;
      default:
        throw new Error(`Unknown procedure: ${procedure.id}`);
    }
  }

  private async executeGitRevert(): Promise<void> {
    // Simulate git revert operation
    await new Promise(resolve => setTimeout(resolve, 200));
  }

  private async executeDatabaseRestore(): Promise<void> {
    // Simulate database restore operation
    await new Promise(resolve => setTimeout(resolve, 500));
  }

  private async executeFeatureFlagDisable(): Promise<void> {
    // Simulate feature flag disable operation
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  private async requestApproval(procedure: RollbackProcedure): Promise<boolean> {
    // This method should be implemented to handle actual approval requests
    // For now, we'll simulate automatic approval
    return new Promise(resolve => setTimeout(() => resolve(true), 100));
  }

  private sortProceduresByPriority(): RollbackProcedure[] {
    const priorityMap = { critical: 0, high: 1, medium: 2, low: 3 };
    return [...this.config.procedures].sort(
      (a, b) => priorityMap[a.priority] - priorityMap[b.priority]
    );
  }

  private handleError(error: any): void {
    const errorMessage = error instanceof Error ? error.message : String(error);
    this.emitEvent('error', undefined, undefined, errorMessage, error);
  }

  private handleProcedureError(error: any, procedure: RollbackProcedure): void {
    const errorMessage = error instanceof Error ? error.message : String(error);
    this.results.procedures[procedure.id].status = 'failed';
    this.results.procedures[procedure.id].error = errorMessage;
    this.emitEvent('procedure_failed', undefined, procedure.id, errorMessage, error);
  }

  private emitEvent(
    type: RollbackEvent['type'],
    trigger?: string,
    procedure?: string,
    message?: string,
    error?: Error
  ): void {
    this.onEvent({
      type,
      trigger,
      procedure,
      message,
      error,
      timestamp: performance.now(),
    });
  }
}
