import { ESLint } from 'eslint';
import { exec } from 'child_process';
import { promisify } from 'util';
import * as fs from 'fs/promises';
import * as path from 'path';

const execAsync = promisify(exec);

interface QualityMetrics {
  codeQuality: {
    lintErrors: number;
    complexityScore: number;
    duplicateCode: number;
    deadCode: number;
    bestPractices: {
      score: number;
      violations: string[];
    };
  };
  documentation: {
    apiCoverage: number;
    userGuideStatus: boolean;
    codeComments: {
      coverage: number;
      quality: number;
    };
    architectureDocs: boolean;
    changelogStatus: boolean;
    versionCompatibility: boolean;
  };
  overall: {
    score: number;
    grade: 'A' | 'B' | 'C' | 'D' | 'F';
    recommendations: string[];
  };
}

export class QualityAssurance {
  private metrics: QualityMetrics = {
    codeQuality: {
      lintErrors: 0,
      complexityScore: 0,
      duplicateCode: 0,
      deadCode: 0,
      bestPractices: {
        score: 100,
        violations: [],
      },
    },
    documentation: {
      apiCoverage: 0,
      userGuideStatus: false,
      codeComments: {
        coverage: 0,
        quality: 0,
      },
      architectureDocs: false,
      changelogStatus: false,
      versionCompatibility: false,
    },
    overall: {
      score: 0,
      grade: 'F',
      recommendations: [],
    },
  };

  async runQualityChecks(projectPath: string): Promise<QualityMetrics> {
    // Code Quality Checks
    await this.runStaticAnalysis(projectPath);
    await this.checkComplexity(projectPath);
    await this.findDuplicateCode(projectPath);
    await this.detectDeadCode(projectPath);
    await this.validateBestPractices(projectPath);

    // Documentation Checks
    await this.validateAPIDocumentation(projectPath);
    await this.validateUserGuide(projectPath);
    await this.analyzeCodeComments(projectPath);
    await this.checkArchitectureDocs(projectPath);
    await this.validateChangelog(projectPath);
    await this.checkVersionCompatibility(projectPath);

    // Calculate Overall Score
    this.calculateOverallScore();

    return this.metrics;
  }

  private async runStaticAnalysis(projectPath: string): Promise<void> {
    const eslint = new ESLint({
      useEslintrc: true,
      fix: false,
    });

    try {
      const results = await eslint.lintFiles([
        path.join(projectPath, 'src/**/*.{ts,tsx}'),
      ]);

      this.metrics.codeQuality.lintErrors = results.reduce(
        (count, result) => count + result.errorCount,
        0
      );

      // Add recommendations based on common lint errors
      const errorTypes = new Map<string, number>();
      results.forEach(result => {
        result.messages.forEach(msg => {
          errorTypes.set(msg.ruleId || 'unknown', 
            (errorTypes.get(msg.ruleId || 'unknown') || 0) + 1);
        });
      });

      // Add recommendations for most common errors
      Array.from(errorTypes.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .forEach(([rule, count]) => {
          this.metrics.overall.recommendations.push(
            `Fix ${count} occurrences of ${rule} lint rule violations`
          );
        });
    } catch (error) {
      console.error('Static analysis failed:', error);
    }
  }

  private async checkComplexity(projectPath: string): Promise<void> {
    try {
      const { stdout } = await execAsync(
        `npx complexity-report --format json ${projectPath}/src`
      );

      const report = JSON.parse(stdout);
      this.metrics.codeQuality.complexityScore = report.average;

      if (report.average > 15) {
        this.metrics.overall.recommendations.push(
          'Reduce code complexity, current average is too high'
        );
      }
    } catch (error) {
      console.error('Complexity analysis failed:', error);
    }
  }

  private async findDuplicateCode(projectPath: string): Promise<void> {
    try {
      const { stdout } = await execAsync(
        `npx jscpd ${projectPath}/src --format typescript --output json`
      );

      const report = JSON.parse(stdout);
      this.metrics.codeQuality.duplicateCode = report.statistics.total.percentage;

      if (report.statistics.total.percentage > 5) {
        this.metrics.overall.recommendations.push(
          'Reduce code duplication, current rate is above 5%'
        );
      }
    } catch (error) {
      console.error('Duplicate code detection failed:', error);
    }
  }

  private async detectDeadCode(projectPath: string): Promise<void> {
    try {
      const { stdout } = await execAsync(
        `npx ts-prune --project ${projectPath}/tsconfig.json --json`
      );

      const unusedExports = JSON.parse(stdout);
      this.metrics.codeQuality.deadCode = unusedExports.length;

      if (unusedExports.length > 0) {
        this.metrics.overall.recommendations.push(
          `Remove ${unusedExports.length} unused exports`
        );
      }
    } catch (error) {
      console.error('Dead code detection failed:', error);
    }
  }

  private async validateBestPractices(projectPath: string): Promise<void> {
    const practices = [
      this.checkTypeScriptConfig(projectPath),
      this.checkTestCoverage(projectPath),
      this.checkErrorHandling(projectPath),
      this.checkPerformancePatterns(projectPath),
    ];

    const results = await Promise.all(practices);
    const violations = results.flat();

    this.metrics.codeQuality.bestPractices = {
      score: Math.max(0, 100 - violations.length * 5),
      violations,
    };

    if (violations.length > 0) {
      this.metrics.overall.recommendations.push(
        'Address best practice violations: ' + violations[0]
      );
    }
  }

  private async checkTypeScriptConfig(projectPath: string): Promise<string[]> {
    const violations: string[] = [];
    const tsConfig = JSON.parse(
      await fs.readFile(path.join(projectPath, 'tsconfig.json'), 'utf-8')
    );

    if (!tsConfig.compilerOptions.strict) {
      violations.push('Enable strict TypeScript checks');
    }

    if (!tsConfig.compilerOptions.noImplicitAny) {
      violations.push('Disable implicit any');
    }

    return violations;
  }

  private async checkTestCoverage(projectPath: string): Promise<string[]> {
    const violations: string[] = [];
    try {
      const { stdout } = await execAsync(
        `npx jest --coverage --json ${projectPath}/src`
      );

      const coverage = JSON.parse(stdout);
      if (coverage.total.lines.pct < 80) {
        violations.push('Increase test coverage to at least 80%');
      }
    } catch (error) {
      violations.push('Unable to determine test coverage');
    }

    return violations;
  }

  private async checkErrorHandling(projectPath: string): Promise<string[]> {
    const violations: string[] = [];
    const files = await this.findTypeScriptFiles(projectPath);

    for (const file of files) {
      const content = await fs.readFile(file, 'utf-8');
      
      if (content.includes('catch (e)') || content.includes('catch(e)')) {
        violations.push('Use specific error types in catch clauses');
      }

      if (content.includes('console.error(')) {
        violations.push('Replace console.error with proper error handling');
      }
    }

    return violations;
  }

  private async checkPerformancePatterns(projectPath: string): Promise<string[]> {
    const violations: string[] = [];
    const files = await this.findTypeScriptFiles(projectPath);

    for (const file of files) {
      const content = await fs.readFile(file, 'utf-8');
      
      if (content.includes('.forEach(') && content.includes('async')) {
        violations.push('Use Promise.all with map instead of forEach with async');
      }

      if (content.includes('useState(') && !content.includes('useCallback(')) {
        violations.push('Consider using useCallback for event handlers');
      }
    }

    return violations;
  }

  private async validateAPIDocumentation(projectPath: string): Promise<void> {
    try {
      const { stdout } = await execAsync(
        `npx typedoc --json ${projectPath}/docs/api.json ${projectPath}/src`
      );

      const docs = JSON.parse(stdout);
      const totalSymbols = docs.children?.length || 0;
      const documentedSymbols = docs.children?.filter(
        (child: any) => child.comment
      ).length || 0;

      this.metrics.documentation.apiCoverage = 
        (documentedSymbols / totalSymbols) * 100;

      if (this.metrics.documentation.apiCoverage < 80) {
        this.metrics.overall.recommendations.push(
          'Improve API documentation coverage'
        );
      }
    } catch (error) {
      console.error('API documentation validation failed:', error);
    }
  }

  private async validateUserGuide(projectPath: string): Promise<void> {
    const guidePath = path.join(projectPath, 'docs/user-guide.md');
    try {
      await fs.access(guidePath);
      const content = await fs.readFile(guidePath, 'utf-8');
      
      this.metrics.documentation.userGuideStatus = 
        content.length > 1000 && // Minimum content length
        content.includes('# Getting Started') && // Required sections
        content.includes('# Usage');

      if (!this.metrics.documentation.userGuideStatus) {
        this.metrics.overall.recommendations.push(
          'Improve user guide documentation'
        );
      }
    } catch {
      this.metrics.documentation.userGuideStatus = false;
      this.metrics.overall.recommendations.push('Create user guide documentation');
    }
  }

  private async analyzeCodeComments(projectPath: string): Promise<void> {
    const files = await this.findTypeScriptFiles(projectPath);
    let totalLines = 0;
    let commentLines = 0;
    let qualityScore = 0;

    for (const file of files) {
      const content = await fs.readFile(file, 'utf-8');
      const lines = content.split('\n');
      totalLines += lines.length;

      const comments = lines.filter(line => 
        line.trim().startsWith('//') || line.trim().startsWith('/*')
      );
      commentLines += comments.length;

      // Analyze comment quality
      qualityScore += comments.filter(comment =>
        comment.length > 10 && // Minimum length
        !comment.includes('TODO') && // No TODOs
        !comment.includes('FIXME') && // No FIXMEs
        /[A-Z]/.test(comment) && // Starts with capital letter
        /[.!?]$/.test(comment.trim()) // Ends with punctuation
      ).length;
    }

    this.metrics.documentation.codeComments = {
      coverage: (commentLines / totalLines) * 100,
      quality: (qualityScore / commentLines) * 100 || 0,
    };

    if (this.metrics.documentation.codeComments.coverage < 20) {
      this.metrics.overall.recommendations.push(
        'Increase code comment coverage'
      );
    }
  }

  private async checkArchitectureDocs(projectPath: string): Promise<void> {
    const architecturePath = path.join(projectPath, 'docs/architecture.md');
    try {
      await fs.access(architecturePath);
      const content = await fs.readFile(architecturePath, 'utf-8');
      
      this.metrics.documentation.architectureDocs = 
        content.includes('# Architecture Overview') &&
        content.includes('## Components') &&
        content.includes('## Data Flow');

      if (!this.metrics.documentation.architectureDocs) {
        this.metrics.overall.recommendations.push(
          'Improve architecture documentation'
        );
      }
    } catch {
      this.metrics.documentation.architectureDocs = false;
      this.metrics.overall.recommendations.push(
        'Create architecture documentation'
      );
    }
  }

  private async validateChangelog(projectPath: string): Promise<void> {
    const changelogPath = path.join(projectPath, 'CHANGELOG.md');
    try {
      await fs.access(changelogPath);
      const content = await fs.readFile(changelogPath, 'utf-8');
      
      this.metrics.documentation.changelogStatus = 
        content.includes('# Changelog') &&
        content.includes('## [') && // Semantic versioning
        content.includes('### Added') && // Keep a Changelog format
        content.includes('### Changed');

      if (!this.metrics.documentation.changelogStatus) {
        this.metrics.overall.recommendations.push(
          'Update changelog to follow Keep a Changelog format'
        );
      }
    } catch {
      this.metrics.documentation.changelogStatus = false;
      this.metrics.overall.recommendations.push('Create changelog');
    }
  }

  private async checkVersionCompatibility(projectPath: string): Promise<void> {
    try {
      const packageJson = JSON.parse(
        await fs.readFile(path.join(projectPath, 'package.json'), 'utf-8')
      );

      this.metrics.documentation.versionCompatibility = 
        packageJson.engines &&
        packageJson.engines.node &&
        packageJson.engines.npm;

      if (!this.metrics.documentation.versionCompatibility) {
        this.metrics.overall.recommendations.push(
          'Specify Node.js and npm version requirements'
        );
      }
    } catch {
      this.metrics.documentation.versionCompatibility = false;
      this.metrics.overall.recommendations.push(
        'Create package.json with version requirements'
      );
    }
  }

  private calculateOverallScore(): void {
    const weights = {
      codeQuality: 0.6,
      documentation: 0.4,
    };

    const codeQualityScore = 
      (100 - this.metrics.codeQuality.lintErrors) * 0.3 +
      (100 - this.metrics.codeQuality.complexityScore) * 0.3 +
      (100 - this.metrics.codeQuality.duplicateCode) * 0.2 +
      (100 - this.metrics.codeQuality.deadCode) * 0.1 +
      this.metrics.codeQuality.bestPractices.score * 0.1;

    const documentationScore = 
      this.metrics.documentation.apiCoverage * 0.3 +
      (this.metrics.documentation.userGuideStatus ? 100 : 0) * 0.2 +
      this.metrics.documentation.codeComments.coverage * 0.2 +
      (this.metrics.documentation.architectureDocs ? 100 : 0) * 0.1 +
      (this.metrics.documentation.changelogStatus ? 100 : 0) * 0.1 +
      (this.metrics.documentation.versionCompatibility ? 100 : 0) * 0.1;

    this.metrics.overall.score = 
      codeQualityScore * weights.codeQuality +
      documentationScore * weights.documentation;

    // Assign grade based on score
    if (this.metrics.overall.score >= 90) this.metrics.overall.grade = 'A';
    else if (this.metrics.overall.score >= 80) this.metrics.overall.grade = 'B';
    else if (this.metrics.overall.score >= 70) this.metrics.overall.grade = 'C';
    else if (this.metrics.overall.score >= 60) this.metrics.overall.grade = 'D';
    else this.metrics.overall.grade = 'F';
  }

  private async findTypeScriptFiles(projectPath: string): Promise<string[]> {
    const { stdout } = await execAsync(
      `find ${projectPath}/src -name "*.ts" -o -name "*.tsx"`
    );
    return stdout.split('\n').filter(Boolean);
  }
}
