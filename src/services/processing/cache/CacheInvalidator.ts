import { CacheManager } from '@/services/processing/cache/CacheManager';

interface InvalidationRule {
  pattern: RegExp;
  dependencies: string[];
  cascade: boolean;
}

interface InvalidationEvent {
  key: string;
  timestamp: number;
  reason: string;
}

export class CacheInvalidator {
  private rules: Map<string, InvalidationRule>;
  private cacheManager: CacheManager;
  private invalidationHistory: InvalidationEvent[];
  private readonly maxHistorySize: number = 1000;

  constructor(cacheManager: CacheManager) {
    this.cacheManager = cacheManager;
    this.rules = new Map();
    this.invalidationHistory = [];
    this.initializeDefaultRules();
  }

  private initializeDefaultRules(): void {
    // Add default invalidation rules
    this.addRule('entity-*', {
      pattern: /^entity-/,
      dependencies: ['theme-*', 'relationship-*'],
      cascade: true,
    });

    this.addRule('theme-*', {
      pattern: /^theme-/,
      dependencies: ['analysis-*'],
      cascade: false,
    });

    this.addRule('relationship-*', {
      pattern: /^relationship-/,
      dependencies: ['network-*'],
      cascade: true,
    });
  }

  public addRule(name: string, rule: InvalidationRule): void {
    this.rules.set(name, rule);
  }

  public async invalidate(key: string, reason: string): Promise<void> {
    const invalidatedKeys = new Set<string>();
    await this.invalidateRecursive(key, invalidatedKeys, reason);
  }

  private async invalidateRecursive(
    key: string,
    invalidatedKeys: Set<string>,
    reason: string
  ): Promise<void> {
    if (invalidatedKeys.has(key)) {return;}

    // Invalidate the key
    await this.cacheManager.invalidate(key);
    invalidatedKeys.add(key);

    // Record the invalidation
    this.recordInvalidation(key, reason);

    // Find and process dependent keys
    const dependentKeys = this.findDependentKeys(key);
    for (const dependentKey of dependentKeys) {
      const rule = this.findMatchingRule(dependentKey);
      if (rule && rule.cascade) {
        await this.invalidateRecursive(
          dependentKey,
          invalidatedKeys,
          `Cascade from ${key}`
        );
      }
    }
  }

  private findDependentKeys(key: string): string[] {
    const dependentKeys: string[] = [];
    for (const [_, rule] of this.rules) {
      if (rule.pattern.test(key)) {
        dependentKeys.push(...rule.dependencies);
      }
    }
    return dependentKeys;
  }

  private findMatchingRule(key: string): InvalidationRule | undefined {
    for (const [_, rule] of this.rules) {
      if (rule.pattern.test(key)) {
        return rule;
      }
    }
    return undefined;
  }

  private recordInvalidation(key: string, reason: string): void {
    const event: InvalidationEvent = {
      key,
      timestamp: Date.now(),
      reason,
    };

    this.invalidationHistory.unshift(event);
    if (this.invalidationHistory.length > this.maxHistorySize) {
      this.invalidationHistory.pop();
    }
  }

  public getInvalidationHistory(limit: number = 10): InvalidationEvent[] {
    return this.invalidationHistory.slice(0, limit);
  }

  public clearHistory(): void {
    this.invalidationHistory = [];
  }

  public getRule(name: string): InvalidationRule | undefined {
    return this.rules.get(name);
  }

  public removeRule(name: string): boolean {
    return this.rules.delete(name);
  }

  public getRules(): Map<string, InvalidationRule> {
    return new Map(this.rules);
  }
}
