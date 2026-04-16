#!/usr/bin/env node
import { program } from 'commander';
import { TestRunner, TestSuite } from './TestRunner';
import { ValidationSuiteGenerator } from './validation/ValidationSuiteGenerator';
import { ValidationRunner } from './validation/ValidationRunner';
import { CrossReferenceValidator } from './validation/CrossReferenceValidator';
import { SanitizationSuiteGenerator } from './validation/SanitizationSuiteGenerator';
import { SanitizationRunner } from './validation/SanitizationRunner';
import { OutputValidationSuiteGenerator } from './validation/OutputValidationSuiteGenerator';
import { OutputValidationRunner } from './validation/OutputValidationRunner';
import { StepFactory } from './factories/NavigationFactory';
import { UserInteractionFactory, FeedbackFactory } from './factories/AnalyticsFactory';
import chalk from 'chalk';
import fs from 'fs/promises';
import path from 'path';

const runner = new TestRunner();
const validationRunner = new ValidationRunner();
const sanitizationRunner = new SanitizationRunner();
const outputValidationRunner = new OutputValidationRunner();

function formatDuration(ms: number): string {
  if (ms < 1000) return `${ms}ms`;
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  if (minutes === 0) return `${seconds}s`;
  return `${minutes}m ${seconds % 60}s`;
}

function printTestResult(result: TestSuite) {
  console.log('\n' + chalk.bold(result.name));
  console.log(chalk.gray(result.description));
  console.log(chalk.gray('─'.repeat(50)));

  result.results.forEach(test => {
    const icon = test.success ? chalk.green('✓') : chalk.red('✗');
    console.log(`${icon} ${test.name} (${formatDuration(test.duration)})`);
    
    if (!test.success && test.error) {
      console.log(chalk.red(`  Error: ${test.error.message}`));
    }

    if (test.details) {
      console.log(chalk.gray(`  Details: ${JSON.stringify(test.details)}`));
    }

    if (test.metadata) {
      Object.entries(test.metadata).forEach(([key, value]) => {
        console.log(chalk.gray(`  ${key}: ${value}`));
      });
    }
  });

  console.log(chalk.gray('─'.repeat(50)));
  console.log(chalk.bold('Summary:'));
  console.log(chalk.green(`  Passed: ${result.summary.passed}`));
  console.log(chalk.red(`  Failed: ${result.summary.failed}`));
  console.log(chalk.blue(`  Total: ${result.summary.total}`));
  console.log(chalk.gray(`  Duration: ${formatDuration(result.summary.duration)}`));
  console.log();
}

program
  .name('test-runner')
  .description('CLI tool for running various types of tests')
  .version('1.0.0');

program
  .command('load')
  .description('Run load tests')
  .option('-u, --users <number>', 'Number of users', '100')
  .option('-d, --duration <hours>', 'Test duration in hours', '1')
  .option('-c, --concurrent <number>', 'Number of concurrent users', '10')
  .option('-x, --complexity <type>', 'Step complexity (simple/moderate/complex)', 'moderate')
  .option('-e, --errors', 'Include error scenarios', false)
  .option('-l, --long-ops', 'Include long operations', false)
  .action(async (options) => {
    try {
      const result = await runner.runLoadTests({
        userCount: parseInt(options.users),
        durationInHours: parseInt(options.duration),
        concurrentUsers: parseInt(options.concurrent),
        stepComplexity: options.complexity as any,
        includeErrors: options.errors,
        includeLongOperations: options.longOps,
      });
      printTestResult(result);
    } catch (error) {
      console.error(chalk.red('Error running load tests:'), error);
      process.exit(1);
    }
  });

program
  .command('security')
  .description('Run security tests')
  .action(async () => {
    try {
      const result = await runner.runSecurityTests();
      printTestResult(result);
    } catch (error) {
      console.error(chalk.red('Error running security tests:'), error);
      process.exit(1);
    }
  });

program
  .command('fuzz')
  .description('Run fuzzing tests')
  .option('-i, --iterations <number>', 'Number of fuzzing iterations', '100')
  .action(async (options) => {
    try {
      const result = await runner.runFuzzingTests(parseInt(options.iterations));
      printTestResult(result);
    } catch (error) {
      console.error(chalk.red('Error running fuzzing tests:'), error);
      process.exit(1);
    }
  });

program
  .command('validate')
  .description('Run validation tests')
  .option('-s, --sample-size <number>', 'Number of sample items to generate', '100')
  .option('-o, --output <path>', 'Output path for validation report', 'validation-report.md')
  .action(async (options) => {
    try {
      console.log(chalk.bold('\nGenerating test data...'));
      
      // Generate test data
      const stepFactory = new StepFactory();
      const interactionFactory = new UserInteractionFactory();
      const feedbackFactory = new FeedbackFactory();

      const steps = stepFactory.createMany({ count: parseInt(options.sampleSize) });
      const interactions = interactionFactory.createMany({ count: parseInt(options.sampleSize) });
      const feedback = feedbackFactory.createMany({ count: parseInt(options.sampleSize) });

      console.log(chalk.bold('\nRunning validation suites...'));

      // Generate and run validation suites
      const stepSuite = ValidationSuiteGenerator.generateStepValidationSuite();
      const interactionSuite = ValidationSuiteGenerator.generateInteractionValidationSuite();
      const feedbackSuite = ValidationSuiteGenerator.generateFeedbackValidationSuite();

      const [stepResults, interactionResults, feedbackResults] = await Promise.all([
        validationRunner.runSuite(stepSuite, steps),
        validationRunner.runSuite(interactionSuite, interactions),
        validationRunner.runSuite(feedbackSuite, feedback),
      ]);

      console.log(chalk.bold('\nRunning cross-reference validation...'));

      // Run cross-reference validation
      const crossReferenceValidator = new CrossReferenceValidator(steps, interactions, feedback);
      const crossReferenceResults = await crossReferenceValidator.validate();

      // Generate validation report
      let report = '# Validation Test Report\n\n';
      report += '## Step Validation\n\n';
      report += validationRunner.generateReport([stepResults]);
      report += '\n## Interaction Validation\n\n';
      report += validationRunner.generateReport([interactionResults]);
      report += '\n## Feedback Validation\n\n';
      report += validationRunner.generateReport([feedbackResults]);
      report += '\n## Cross-Reference Validation\n\n';
      report += crossReferenceValidator.generateReport(crossReferenceResults);

      // Save report
      const outputPath = path.resolve(options.output);
      await fs.writeFile(outputPath, report, 'utf8');

      console.log(chalk.green(`\nValidation report saved to: ${outputPath}`));

      // Print summary
      const totalErrors = stepResults.summary.invalid + 
                         interactionResults.summary.invalid + 
                         feedbackResults.summary.invalid +
                         crossReferenceResults.errors.length;

      const totalWarnings = stepResults.summary.warnings +
                           interactionResults.summary.warnings +
                           feedbackResults.summary.warnings +
                           crossReferenceResults.warnings.length;

      console.log(chalk.bold('\nValidation Summary:'));
      console.log(chalk.red(`  Total Errors: ${totalErrors}`));
      console.log(chalk.yellow(`  Total Warnings: ${totalWarnings}`));
      console.log(chalk.gray(`  Sample Size: ${options.sampleSize}`));

      if (totalErrors > 0) {
        process.exit(1);
      }
    } catch (error) {
      console.error(chalk.red('Error running validation tests:'), error);
      process.exit(1);
    }
  });

program
  .command('sanitize')
  .description('Run sanitization tests')
  .option('-s, --sample-size <number>', 'Number of sample items to generate', '100')
  .option('-o, --output <path>', 'Output path for sanitization report', 'sanitization-report.md')
  .action(async (options) => {
    try {
      console.log(chalk.bold('\nGenerating test data...'));
      
      // Generate test data
      const stepFactory = new StepFactory();
      const interactionFactory = new UserInteractionFactory();
      const feedbackFactory = new FeedbackFactory();

      const steps = stepFactory.createMany({ count: parseInt(options.sampleSize) });
      const interactions = interactionFactory.createMany({ count: parseInt(options.sampleSize) });
      const feedback = feedbackFactory.createMany({ count: parseInt(options.sampleSize) });

      console.log(chalk.bold('\nRunning sanitization suites...'));

      // Generate and run sanitization suites
      const stepSuite = SanitizationSuiteGenerator.generateStepSanitizationSuite();
      const interactionSuite = SanitizationSuiteGenerator.generateInteractionSanitizationSuite();
      const feedbackSuite = SanitizationSuiteGenerator.generateFeedbackSanitizationSuite();

      const [stepResults, interactionResults, feedbackResults] = await Promise.all([
        sanitizationRunner.runSuite(stepSuite, steps),
        sanitizationRunner.runSuite(interactionSuite, interactions),
        sanitizationRunner.runSuite(feedbackSuite, feedback),
      ]);

      // Generate sanitization report
      let report = '# Sanitization Test Report\n\n';
      report += '## Step Sanitization\n\n';
      report += sanitizationRunner.generateReport([stepResults]);
      report += '\n## Interaction Sanitization\n\n';
      report += sanitizationRunner.generateReport([interactionResults]);
      report += '\n## Feedback Sanitization\n\n';
      report += sanitizationRunner.generateReport([feedbackResults]);

      // Save report
      const outputPath = path.resolve(options.output);
      await fs.writeFile(outputPath, report, 'utf8');

      console.log(chalk.green(`\nSanitization report saved to: ${outputPath}`));

      // Print summary
      const totalChanges = stepResults.summary.totalChanges + 
                          interactionResults.summary.totalChanges + 
                          feedbackResults.summary.totalChanges;

      const significantChanges = stepResults.changes.significant.length +
                                interactionResults.changes.significant.length +
                                feedbackResults.changes.significant.length;

      console.log(chalk.bold('\nSanitization Summary:'));
      console.log(chalk.blue(`  Total Changes: ${totalChanges}`));
      console.log(chalk.yellow(`  Significant Changes: ${significantChanges}`));
      console.log(chalk.gray(`  Sample Size: ${options.sampleSize}`));

      if (significantChanges > 0) {
        process.exit(1);
      }
    } catch (error) {
      console.error(chalk.red('Error running sanitization tests:'), error);
      process.exit(1);
    }
  });

program
  .command('validate-output')
  .description('Run output validation tests')
  .option('-s, --sample-size <number>', 'Number of sample items to generate', '100')
  .option('-o, --output <path>', 'Output path for validation report', 'output-validation-report.md')
  .action(async (options) => {
    try {
      console.log(chalk.bold('\nGenerating test data...'));
      
      // Generate test data
      const stepFactory = new StepFactory();
      const interactionFactory = new UserInteractionFactory();
      const feedbackFactory = new FeedbackFactory();

      const steps = stepFactory.createMany({ count: parseInt(options.sampleSize) });
      const interactions = interactionFactory.createMany({ count: parseInt(options.sampleSize) });
      const feedback = feedbackFactory.createMany({ count: parseInt(options.sampleSize) });

      console.log(chalk.bold('\nRunning output validation suites...'));

      // Generate and run output validation suites
      const stepSuite = OutputValidationSuiteGenerator.generateStepOutputValidationSuite();
      const interactionSuite = OutputValidationSuiteGenerator.generateInteractionOutputValidationSuite();
      const feedbackSuite = OutputValidationSuiteGenerator.generateFeedbackOutputValidationSuite();

      const [stepResults, interactionResults, feedbackResults] = await Promise.all([
        outputValidationRunner.runSuite(stepSuite, steps),
        outputValidationRunner.runSuite(interactionSuite, interactions),
        outputValidationRunner.runSuite(feedbackSuite, feedback),
      ]);

      // Generate output validation report
      let report = '# Output Validation Test Report\n\n';
      report += '## Step Output Validation\n\n';
      report += outputValidationRunner.generateReport([stepResults]);
      report += '\n## Interaction Output Validation\n\n';
      report += outputValidationRunner.generateReport([interactionResults]);
      report += '\n## Feedback Output Validation\n\n';
      report += outputValidationRunner.generateReport([feedbackResults]);

      // Save report
      const outputPath = path.resolve(options.output);
      await fs.writeFile(outputPath, report, 'utf8');

      console.log(chalk.green(`\nOutput validation report saved to: ${outputPath}`));

      // Print summary
      const totalInvalid = stepResults.summary.invalid + 
                          interactionResults.summary.invalid + 
                          feedbackResults.summary.invalid;

      const totalWarnings = stepResults.summary.warnings +
                           interactionResults.summary.warnings +
                           feedbackResults.summary.warnings;

      const totalVulnerabilities = stepResults.security.vulnerabilitiesDetected +
                                  interactionResults.security.vulnerabilitiesDetected +
                                  feedbackResults.security.vulnerabilitiesDetected;

      console.log(chalk.bold('\nOutput Validation Summary:'));
      console.log(chalk.red(`  Invalid Items: ${totalInvalid}`));
      console.log(chalk.yellow(`  Warnings: ${totalWarnings}`));
      console.log(chalk.red(`  Security Vulnerabilities: ${totalVulnerabilities}`));
      console.log(chalk.gray(`  Sample Size: ${options.sampleSize}`));

      if (totalInvalid > 0 || totalVulnerabilities > 0) {
        process.exit(1);
      }
    } catch (error) {
      console.error(chalk.red('Error running output validation tests:'), error);
      process.exit(1);
    }
  });

program
  .command('all')
  .description('Run all tests')
  .action(async () => {
    try {
      console.log(chalk.bold('\nRunning all tests...\n'));

      const loadResult = await runner.runLoadTests({
        userCount: 100,
        durationInHours: 1,
        concurrentUsers: 10,
        stepComplexity: 'moderate',
        includeErrors: true,
        includeLongOperations: true,
      });
      printTestResult(loadResult);

      const securityResult = await runner.runSecurityTests();
      printTestResult(securityResult);

      const fuzzingResult = await runner.runFuzzingTests(100);
      printTestResult(fuzzingResult);

      // Generate test data
      const stepFactory = new StepFactory();
      const interactionFactory = new UserInteractionFactory();
      const feedbackFactory = new FeedbackFactory();

      const steps = stepFactory.createMany({ count: 100 });
      const interactions = interactionFactory.createMany({ count: 100 });
      const feedback = feedbackFactory.createMany({ count: 100 });

      // Run validation tests
      const stepValidationSuite = ValidationSuiteGenerator.generateStepValidationSuite();
      const interactionValidationSuite = ValidationSuiteGenerator.generateInteractionValidationSuite();
      const feedbackValidationSuite = ValidationSuiteGenerator.generateFeedbackValidationSuite();

      const [stepValidationResults, interactionValidationResults, feedbackValidationResults] = await Promise.all([
        validationRunner.runSuite(stepValidationSuite, steps),
        validationRunner.runSuite(interactionValidationSuite, interactions),
        validationRunner.runSuite(feedbackValidationSuite, feedback),
      ]);

      // Run sanitization tests
      const stepSanitizationSuite = SanitizationSuiteGenerator.generateStepSanitizationSuite();
      const interactionSanitizationSuite = SanitizationSuiteGenerator.generateInteractionSanitizationSuite();
      const feedbackSanitizationSuite = SanitizationSuiteGenerator.generateFeedbackSanitizationSuite();

      const [stepSanitizationResults, interactionSanitizationResults, feedbackSanitizationResults] = await Promise.all([
        sanitizationRunner.runSuite(stepSanitizationSuite, steps),
        sanitizationRunner.runSuite(interactionSanitizationSuite, interactions),
        sanitizationRunner.runSuite(feedbackSanitizationSuite, feedback),
      ]);

      // Run output validation tests
      const stepOutputValidationSuite = OutputValidationSuiteGenerator.generateStepOutputValidationSuite();
      const interactionOutputValidationSuite = OutputValidationSuiteGenerator.generateInteractionOutputValidationSuite();
      const feedbackOutputValidationSuite = OutputValidationSuiteGenerator.generateFeedbackOutputValidationSuite();

      const [stepOutputValidationResults, interactionOutputValidationResults, feedbackOutputValidationResults] = await Promise.all([
        outputValidationRunner.runSuite(stepOutputValidationSuite, steps),
        outputValidationRunner.runSuite(interactionOutputValidationSuite, interactions),
        outputValidationRunner.runSuite(feedbackOutputValidationSuite, feedback),
      ]);

      // Print overall summary
      const total = loadResult.summary.total + 
                   securityResult.summary.total + 
                   fuzzingResult.summary.total +
                   stepValidationResults.summary.total +
                   interactionValidationResults.summary.total +
                   feedbackValidationResults.summary.total +
                   stepOutputValidationResults.summary.total +
                   interactionOutputValidationResults.summary.total +
                   feedbackOutputValidationResults.summary.total;

      const passed = loadResult.summary.passed + 
                    securityResult.summary.passed + 
                    fuzzingResult.summary.passed +
                    stepValidationResults.summary.valid +
                    interactionValidationResults.summary.valid +
                    feedbackValidationResults.summary.valid +
                    stepOutputValidationResults.summary.valid +
                    interactionOutputValidationResults.summary.valid +
                    feedbackOutputValidationResults.summary.valid;

      const failed = total - passed;

      const duration = loadResult.summary.duration + 
                      securityResult.summary.duration + 
                      fuzzingResult.summary.duration +
                      stepValidationResults.duration +
                      interactionValidationResults.duration +
                      feedbackValidationResults.duration +
                      stepOutputValidationResults.duration +
                      interactionOutputValidationResults.duration +
                      feedbackOutputValidationResults.duration;

      console.log(chalk.bold('\nOverall Summary:'));
      console.log(chalk.green(`  Total Passed: ${passed}`));
      console.log(chalk.red(`  Total Failed: ${failed}`));
      console.log(chalk.blue(`  Total Tests: ${total}`));
      console.log(chalk.gray(`  Total Duration: ${formatDuration(duration)}`));
      console.log();

      if (failed > 0) {
        process.exit(1);
      }
    } catch (error) {
      console.error(chalk.red('Error running all tests:'), error);
      process.exit(1);
    }
  });

program.parse(process.argv); 