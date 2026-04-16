import { SanitizationSuite } from './SanitizationSuiteGenerator';
import { SanitizationResult, SanitizationChange } from './Sanitizer';

export interface SanitizationRunResult<T> {
  suiteName: string;
  suiteDescription: string;
  timestamp: number;
  duration: number;
  results: SanitizationResult<T>[];
  data: {
    original: T[];
    sanitized: T[];
  };
  summary: {
    total: number;
    changed: number;
    unchanged: number;
    totalChanges: number;
    averageChangesPerItem: number;
  };
  changes: {
    byRule: Record<string, number>;
    byField: Record<string, number>;
    significant: SanitizationChange[];
  };
  performance: {
    averageExecutionTime: number;
    slowestRule: string;
    fastestRule: string;
    ruleExecutionTimes: Record<string, number>;
  };
}

export class SanitizationRunner {
  async runSuite<T>(suite: SanitizationSuite<T>, data: T[]): Promise<SanitizationRunResult<T>> {
    const startTime = performance.now();
    const results = await suite.sanitizer.sanitizeMany(data);
    const duration = performance.now() - startTime;

    // Collect all changes
    const allChanges = results.flatMap(result => result.changes);
    const changedItems = results.filter(result => result.changes.length > 0);

    // Calculate changes by rule and field
    const changesByRule: Record<string, number> = {};
    const changesByField: Record<string, number> = {};
    allChanges.forEach(change => {
      changesByRule[change.rule] = (changesByRule[change.rule] || 0) + 1;
      changesByField[change.field] = (changesByField[change.field] || 0) + 1;
    });

    // Find significant changes (e.g., type conversions, large value changes)
    const significantChanges = allChanges.filter(change => {
      const originalType = typeof change.originalValue;
      const sanitizedType = typeof change.sanitizedValue;

      return (
        originalType !== sanitizedType ||
        (originalType === 'number' &&
          Math.abs(change.originalValue - change.sanitizedValue) > 10) ||
        (originalType === 'string' &&
          Math.abs(change.originalValue.length - change.sanitizedValue.length) > 10)
      );
    });

    // Calculate rule execution times
    const ruleExecutionTimes: Record<string, number> = {};
    results.forEach(result => {
      result.metadata.rulesApplied.forEach((rule, index) => {
        ruleExecutionTimes[rule] = (ruleExecutionTimes[rule] || 0) + result.metadata.executionTime;
      });
    });

    // Find slowest and fastest rules
    const ruleEntries = Object.entries(ruleExecutionTimes);
    const slowestRule = ruleEntries.reduce((a, b) => (a[1] > b[1] ? a : b))[0];
    const fastestRule = ruleEntries.reduce((a, b) => (a[1] < b[1] ? a : b))[0];

    return {
      suiteName: suite.name,
      suiteDescription: suite.description,
      timestamp: Date.now(),
      duration,
      results,
      data: {
        original: data,
        sanitized: results.map(r => r.sanitized),
      },
      summary: {
        total: data.length,
        changed: changedItems.length,
        unchanged: data.length - changedItems.length,
        totalChanges: allChanges.length,
        averageChangesPerItem: allChanges.length / data.length,
      },
      changes: {
        byRule: changesByRule,
        byField: changesByField,
        significant: significantChanges,
      },
      performance: {
        averageExecutionTime: duration / data.length,
        slowestRule,
        fastestRule,
        ruleExecutionTimes,
      },
    };
  }

  async runSuites<T>(suites: SanitizationSuite<T>[], data: T[]): Promise<SanitizationRunResult<T>[]> {
    return Promise.all(suites.map(suite => this.runSuite(suite, data)));
  }

  generateReport(results: SanitizationRunResult<any>[]): string {
    let report = '# Sanitization Report\n\n';

    results.forEach(result => {
      report += `## ${result.suiteName}\n`;
      report += `${result.suiteDescription}\n\n`;

      report += '### Summary\n';
      report += `- Total Items: ${result.summary.total}\n`;
      report += `- Changed Items: ${result.summary.changed}\n`;
      report += `- Unchanged Items: ${result.summary.unchanged}\n`;
      report += `- Total Changes: ${result.summary.totalChanges}\n`;
      report += `- Average Changes per Item: ${result.summary.averageChangesPerItem.toFixed(2)}\n\n`;

      report += '### Changes by Rule\n';
      Object.entries(result.changes.byRule)
        .sort(([, a], [, b]) => b - a)
        .forEach(([rule, count]) => {
          report += `- ${rule}: ${count}\n`;
        });
      report += '\n';

      report += '### Changes by Field\n';
      Object.entries(result.changes.byField)
        .sort(([, a], [, b]) => b - a)
        .forEach(([field, count]) => {
          report += `- ${field}: ${count}\n`;
        });
      report += '\n';

      if (result.changes.significant.length > 0) {
        report += '### Significant Changes\n';
        result.changes.significant.forEach(change => {
          report += `- ${change.rule} on ${change.field}:\n`;
          report += `  Original: ${JSON.stringify(change.originalValue)}\n`;
          report += `  Sanitized: ${JSON.stringify(change.sanitizedValue)}\n`;
        });
        report += '\n';
      }

      report += '### Performance\n';
      report += `- Average Execution Time: ${result.performance.averageExecutionTime.toFixed(2)}ms\n`;
      report += `- Slowest Rule: ${result.performance.slowestRule}\n`;
      report += `- Fastest Rule: ${result.performance.fastestRule}\n\n`;
    });

    return report;
  }

  async sanitizeAndReport<T>(suites: SanitizationSuite<T>[], data: T[]): Promise<string> {
    const results = await this.runSuites(suites, data);
    return this.generateReport(results);
  }
} 