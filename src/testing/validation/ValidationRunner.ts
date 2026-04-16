import { ValidationSuite } from './ValidationSuiteGenerator';
import { ValidationResult, ValidationError } from './ValidationSchema';

export interface ValidationRunResult<T> {
  suiteName: string;
  suiteDescription: string;
  timestamp: number;
  duration: number;
  results: ValidationResult[];
  data: T[];
  summary: {
    total: number;
    valid: number;
    invalid: number;
    warnings: number;
    infos: number;
    coverage: number;
  };
  errors: {
    critical: ValidationError[];
    warnings: ValidationError[];
    infos: ValidationError[];
  };
  performance: {
    averageExecutionTime: number;
    slowestRule: string;
    fastestRule: string;
    ruleExecutionTimes: Record<string, number>;
  };
}

export class ValidationRunner {
  async runSuite<T>(suite: ValidationSuite<T>, data: T[]): Promise<ValidationRunResult<T>> {
    const startTime = performance.now();
    const results: ValidationResult[] = [];
    const ruleExecutionTimes: Record<string, number> = {};

    // Add rules to schema
    suite.schema.addRules(suite.rules);

    // Validate each item
    for (const item of data) {
      const result = await suite.schema.validate(item);
      results.push(result);

      // Collect rule execution times
      Object.entries(result.coverage.ruleExecutionTimes).forEach(([rule, time]) => {
        ruleExecutionTimes[rule] = (ruleExecutionTimes[rule] || 0) + time;
      });
    }

    // Calculate average execution times
    Object.keys(ruleExecutionTimes).forEach(rule => {
      ruleExecutionTimes[rule] /= data.length;
    });

    // Find slowest and fastest rules
    const ruleEntries = Object.entries(ruleExecutionTimes);
    const slowestRule = ruleEntries.reduce((a, b) => a[1] > b[1] ? a : b)[0];
    const fastestRule = ruleEntries.reduce((a, b) => a[1] < b[1] ? a : b)[0];

    // Collect all errors
    const allErrors = results.reduce(
      (acc, result) => {
        acc.critical.push(...result.errors);
        acc.warnings.push(...result.warnings);
        acc.infos.push(...result.infos);
        return acc;
      },
      { critical: [] as ValidationError[], warnings: [] as ValidationError[], infos: [] as ValidationError[] }
    );

    // Calculate coverage
    const totalCoverage = results.reduce(
      (sum, result) => sum + result.coverage.coverage,
      0
    ) / results.length;

    // Calculate summary
    const summary = {
      total: data.length,
      valid: results.filter(r => r.valid).length,
      invalid: results.filter(r => !r.valid).length,
      warnings: allErrors.warnings.length,
      infos: allErrors.infos.length,
      coverage: totalCoverage,
    };

    const duration = performance.now() - startTime;

    return {
      suiteName: suite.name,
      suiteDescription: suite.description,
      timestamp: Date.now(),
      duration,
      results,
      data,
      summary,
      errors: allErrors,
      performance: {
        averageExecutionTime: duration / data.length,
        slowestRule,
        fastestRule,
        ruleExecutionTimes,
      },
    };
  }

  async runSuites<T>(suites: ValidationSuite<T>[], data: T[]): Promise<ValidationRunResult<T>[]> {
    return Promise.all(suites.map(suite => this.runSuite(suite, data)));
  }

  generateReport(results: ValidationRunResult<any>[]): string {
    let report = '# Validation Report\n\n';

    results.forEach(result => {
      report += `## ${result.suiteName}\n`;
      report += `${result.suiteDescription}\n\n`;

      report += '### Summary\n';
      report += `- Total Items: ${result.summary.total}\n`;
      report += `- Valid: ${result.summary.valid}\n`;
      report += `- Invalid: ${result.summary.invalid}\n`;
      report += `- Warnings: ${result.summary.warnings}\n`;
      report += `- Infos: ${result.summary.infos}\n`;
      report += `- Coverage: ${(result.summary.coverage * 100).toFixed(2)}%\n\n`;

      if (result.summary.invalid > 0) {
        report += '### Critical Errors\n';
        result.errors.critical.forEach(error => {
          report += `- ${error.rule}: ${error.message}\n`;
        });
        report += '\n';
      }

      if (result.summary.warnings > 0) {
        report += '### Warnings\n';
        result.errors.warnings.forEach(warning => {
          report += `- ${warning.rule}: ${warning.message}\n`;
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

  async validateAndReport<T>(suites: ValidationSuite<T>[], data: T[]): Promise<string> {
    const results = await this.runSuites(suites, data);
    return this.generateReport(results);
  }
} 