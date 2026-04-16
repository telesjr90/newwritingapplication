import { OutputValidationSuite } from './OutputValidationSuiteGenerator';
import { OutputValidationResult } from './OutputValidator';

export interface OutputValidationRunResult<T> {
  suiteName: string;
  suiteDescription: string;
  timestamp: number;
  duration: number;
  results: OutputValidationResult[];
  data: {
    original: T[];
    valid: T[];
    invalid: T[];
  };
  summary: {
    total: number;
    valid: number;
    invalid: number;
    warnings: number;
    infos: number;
  };
  integrity: {
    totalChecked: number;
    verified: number;
    failed: number;
    hashMismatches: string[];
  };
  performance: {
    averageExecutionTime: number;
    maxExecutionTime: number;
    thresholdExceeded: number;
    slowestOperation: string;
  };
  security: {
    vulnerabilitiesDetected: number;
    sensitiveDataExposed: number;
    vulnerabilityTypes: Record<string, number>;
  };
  metadata: {
    validationDuration: number;
    rulesExecuted: string[];
    memoryUsage: number;
  };
}

export class OutputValidationRunner {
  async runSuite<T>(
    suite: OutputValidationSuite<T>,
    data: T[]
  ): Promise<OutputValidationRunResult<T>> {
    const startTime = performance.now();
    const results = await suite.validator.validateMany(data);
    const duration = performance.now() - startTime;

    // Separate valid and invalid data
    const validResults = results.filter(r => r.valid);
    const invalidResults = results.filter(r => !r.valid);

    // Collect all warnings and infos
    const warnings = results.flatMap(r => r.warnings);
    const infos = results.flatMap(r => r.infos);

    // Analyze integrity results
    const integrityResults = results.map(r => r.integrity);
    const hashMismatches = integrityResults
      .filter(i => !i.verified)
      .map(i => i.hash);

    // Analyze performance results
    const executionTimes = results.map(r => r.performance.executionTime);
    const maxExecutionTime = Math.max(...executionTimes);
    const thresholdExceeded = results.filter(
      r => r.performance.thresholdExceeded
    ).length;
    const slowestOperation = results.reduce((prev, curr) =>
      curr.performance.executionTime > prev.performance.executionTime ? curr : prev
    ).metadata.rulesExecuted[0];

    // Analyze security results
    const vulnerabilityTypes: Record<string, number> = {};
    results.forEach(r => {
      r.security.vulnerabilitiesDetected.forEach(v => {
        vulnerabilityTypes[v] = (vulnerabilityTypes[v] || 0) + 1;
      });
    });

    // Collect executed rules
    const rulesExecuted = Array.from(
      new Set(results.flatMap(r => r.metadata.rulesExecuted))
    );

    return {
      suiteName: suite.name,
      suiteDescription: suite.description,
      timestamp: Date.now(),
      duration,
      results,
      data: {
        original: data,
        valid: data.filter((_, i) => results[i].valid),
        invalid: data.filter((_, i) => !results[i].valid),
      },
      summary: {
        total: data.length,
        valid: validResults.length,
        invalid: invalidResults.length,
        warnings: warnings.length,
        infos: infos.length,
      },
      integrity: {
        totalChecked: integrityResults.length,
        verified: integrityResults.filter(i => i.verified).length,
        failed: integrityResults.filter(i => !i.verified).length,
        hashMismatches,
      },
      performance: {
        averageExecutionTime: duration / data.length,
        maxExecutionTime,
        thresholdExceeded,
        slowestOperation,
      },
      security: {
        vulnerabilitiesDetected: results.reduce(
          (sum, r) => sum + r.security.vulnerabilitiesDetected.length,
          0
        ),
        sensitiveDataExposed: results.filter(r => r.security.sensitiveDataExposed)
          .length,
        vulnerabilityTypes,
      },
      metadata: {
        validationDuration: duration,
        rulesExecuted,
        memoryUsage: process.memoryUsage().heapUsed,
      },
    };
  }

  async runSuites<T>(
    suites: OutputValidationSuite<T>[],
    data: T[]
  ): Promise<OutputValidationRunResult<T>[]> {
    return Promise.all(suites.map(suite => this.runSuite(suite, data)));
  }

  generateReport(results: OutputValidationRunResult<any>[]): string {
    let report = '# Output Validation Report\n\n';

    results.forEach(result => {
      report += `## ${result.suiteName}\n`;
      report += `${result.suiteDescription}\n\n`;

      report += '### Summary\n';
      report += `- Total Items: ${result.summary.total}\n`;
      report += `- Valid Items: ${result.summary.valid}\n`;
      report += `- Invalid Items: ${result.summary.invalid}\n`;
      report += `- Warnings: ${result.summary.warnings}\n`;
      report += `- Infos: ${result.summary.infos}\n\n`;

      report += '### Integrity\n';
      report += `- Total Checked: ${result.integrity.totalChecked}\n`;
      report += `- Verified: ${result.integrity.verified}\n`;
      report += `- Failed: ${result.integrity.failed}\n`;
      if (result.integrity.hashMismatches.length > 0) {
        report += '- Hash Mismatches:\n';
        result.integrity.hashMismatches.forEach(hash => {
          report += `  - ${hash}\n`;
        });
      }
      report += '\n';

      report += '### Performance\n';
      report += `- Average Execution Time: ${result.performance.averageExecutionTime.toFixed(2)}ms\n`;
      report += `- Max Execution Time: ${result.performance.maxExecutionTime.toFixed(2)}ms\n`;
      report += `- Threshold Exceeded: ${result.performance.thresholdExceeded} times\n`;
      report += `- Slowest Operation: ${result.performance.slowestOperation}\n\n`;

      report += '### Security\n';
      report += `- Vulnerabilities Detected: ${result.security.vulnerabilitiesDetected}\n`;
      report += `- Sensitive Data Exposed: ${result.security.sensitiveDataExposed}\n`;
      if (Object.keys(result.security.vulnerabilityTypes).length > 0) {
        report += '- Vulnerability Types:\n';
        Object.entries(result.security.vulnerabilityTypes).forEach(([type, count]) => {
          report += `  - ${type}: ${count}\n`;
        });
      }
      report += '\n';

      report += '### Metadata\n';
      report += `- Validation Duration: ${result.metadata.validationDuration.toFixed(2)}ms\n`;
      report += `- Memory Usage: ${(result.metadata.memoryUsage / 1024 / 1024).toFixed(2)}MB\n`;
      report += '- Rules Executed:\n';
      result.metadata.rulesExecuted.forEach(rule => {
        report += `  - ${rule}\n`;
      });
      report += '\n';
    });

    return report;
  }

  async validateAndReport<T>(
    suites: OutputValidationSuite<T>[],
    data: T[]
  ): Promise<string> {
    const results = await this.runSuites(suites, data);
    return this.generateReport(results);
  }
} 