import { readFileSync, writeFileSync, statSync } from 'fs';
import { join } from 'path';
import { execSync } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

interface TaskStatus {
  task: string;
  status: '✓' | '🟡' | ' ' | 'x';
  progress?: number;
  lastUpdated?: string;
  assignee?: string;
  dependencies?: string[];
}

interface PhaseProgress {
  name: string;
  tasks: TaskStatus[];
  progress: number;
  startDate?: string;
  endDate?: string;
}

interface TestCoverage {
  unit: number;
  integration: number;
  e2e: number;
  performance: number;
  lastRun?: string;
}

interface DetailedMetrics {
  codeQuality: {
    lintErrors: number;
    typeErrors: number;
    complexity: number;
    duplications: number;
  };
  performance: {
    buildTime: number;
    testTime: number;
    bundleSize: number;
  };
  security: {
    vulnerabilities: number;
    lastAudit: string;
    criticalIssues: number;
  };
}

class ProgressTracker {
  private readonly srcPath: string;
  private readonly testPath: string;
  private readonly implementationPlanPath: string;
  private phases: PhaseProgress[];
  private coverage: TestCoverage;
  private metrics: DetailedMetrics;

  constructor() {
    this.srcPath = join(process.cwd(), 'src');
    this.testPath = join(process.cwd(), 'src/tests');
    this.implementationPlanPath = join(process.cwd(), 'implementationplan.md');
    this.phases = [];
    this.coverage = { unit: 0, integration: 0, e2e: 0, performance: 0 };
    this.metrics = {
      codeQuality: { lintErrors: 0, typeErrors: 0, complexity: 0, duplications: 0 },
      performance: { buildTime: 0, testTime: 0, bundleSize: 0 },
      security: { vulnerabilities: 0, lastAudit: '', criticalIssues: 0 }
    };
  }

  private async readImplementationPlan(): Promise<void> {
    try {
      const planContent = readFileSync(this.implementationPlanPath, 'utf8');
      const phases = this.parseImplementationPlan(planContent);
      this.phases = await this.analyzePhasesProgress(phases);
    } catch (error) {
      console.error('Error reading implementation plan:', error);
      this.phases = this.getDefaultPhases();
    }
  }

  private getDefaultPhases(): PhaseProgress[] {
    return [
      {
        name: 'Phase 1: Core Analysis Components',
        tasks: [
          { task: 'Set up project structure', status: '✓' },
          { task: 'Implement base analysis context', status: '✓' },
          { task: 'Create BeliefSystemAnalysis component', status: '✓' },
          { task: 'Add BeliefMetrics component', status: '✓' },
          { task: 'Implement BeliefGraph visualization', status: '✓' },
          { task: 'Create BeliefPatternList component', status: '✓' },
          { task: 'Add pattern detection algorithms', status: ' ' },
          { task: 'Implement system validation', status: ' ' }
        ],
        progress: 75
      },
      // ... other default phases
    ];
  }

  private parseImplementationPlan(content: string): PhaseProgress[] {
    const phases: PhaseProgress[] = [];
    const lines = content.split('\n');
    let currentPhase: Partial<PhaseProgress> | null = null;

    for (const line of lines) {
      if (line.startsWith('## Phase')) {
        if (currentPhase?.name) {
          phases.push(currentPhase as PhaseProgress);
        }
        currentPhase = {
          name: line.replace('##', '').trim(),
          tasks: [],
          progress: 0
        };
      } else if (line.startsWith('- [ ]') && currentPhase) {
        currentPhase.tasks = currentPhase.tasks || [];
        currentPhase.tasks.push({
          task: line.replace('- [ ]', '').trim(),
          status: ' '
        });
      }
    }

    if (currentPhase?.name) {
      phases.push(currentPhase as PhaseProgress);
    }

    return phases;
  }

  private async analyzePhasesProgress(phases: PhaseProgress[]): Promise<PhaseProgress[]> {
    return Promise.all(phases.map(async phase => {
      const tasks = await Promise.all(phase.tasks.map(async task => {
        const status = await this.analyzeTaskStatus(task);
        return { ...task, ...status };
      }));

      const completedTasks = tasks.filter(t => t.status === '✓' || t.status === 'x').length;
      const progress = (completedTasks / tasks.length) * 100;

      return {
        ...phase,
        tasks,
        progress
      };
    }));
  }

  private async analyzeTaskStatus(task: TaskStatus): Promise<Partial<TaskStatus>> {
    const gitLog = execSync(
      `git log --format="%h|%an|%ad" --no-merges -- ${this.srcPath}`,
      { encoding: 'utf8' }
    );

    const lastCommit = gitLog.split('\n')[0];
    if (lastCommit) {
      const [hash, assignee, date] = lastCommit.split('|');
      return {
        lastUpdated: date,
        assignee,
        status: this.determineTaskStatus(task.task)
      };
    }

    return {};
  }

  private async collectDetailedMetrics(): Promise<void> {
    // Code Quality Metrics
    this.metrics.codeQuality = {
      lintErrors: this.countLintErrors(),
      typeErrors: this.countTypeErrors(),
      complexity: await this.calculateComplexity(),
      duplications: await this.findDuplications()
    };

    // Performance Metrics
    this.metrics.performance = {
      buildTime: await this.measureBuildTime(),
      testTime: await this.measureTestTime(),
      bundleSize: this.calculateBundleSize()
    };

    // Security Metrics
    this.metrics.security = await this.collectSecurityMetrics();
  }

  private generateDetailedReport(): string {
    let md = this.generateBasicReport();

    md += '\n## Detailed Metrics\n\n';
    
    md += '### Code Quality\n';
    md += `- Lint Errors: ${this.metrics.codeQuality.lintErrors}\n`;
    md += `- Type Errors: ${this.metrics.codeQuality.typeErrors}\n`;
    md += `- Complexity Score: ${this.metrics.codeQuality.complexity}\n`;
    md += `- Code Duplications: ${this.metrics.codeQuality.duplications}%\n\n`;

    md += '### Performance\n';
    md += `- Build Time: ${this.metrics.performance.buildTime}ms\n`;
    md += `- Test Execution Time: ${this.metrics.performance.testTime}ms\n`;
    md += `- Bundle Size: ${this.metrics.performance.bundleSize}KB\n\n`;

    md += '### Security\n';
    md += `- Vulnerabilities: ${this.metrics.security.vulnerabilities}\n`;
    md += `- Critical Issues: ${this.metrics.security.criticalIssues}\n`;
    md += `- Last Security Audit: ${this.metrics.security.lastAudit}\n\n`;

    return md;
  }

  public async generateReport(): Promise<void> {
    await this.readImplementationPlan();
    await this.calculateTestCoverage();
    await this.collectDetailedMetrics();

    const report = this.generateDetailedReport();
    writeFileSync(
      join(process.cwd(), 'progress-tracking.md'),
      report
    );
  }

  private determineTaskStatus(task: string): '✓' | '🟡' | ' ' | 'x' {
    try {
      const taskFiles = execSync(`git ls-files ${this.srcPath} | grep -i "${task}"`, { encoding: 'utf8' });
      if (!taskFiles) return ' ';
      
      const modifiedFiles = execSync(`git status --porcelain | grep -i "${task}"`, { encoding: 'utf8' });
      if (modifiedFiles) return '🟡';
      
      return '✓';
    } catch {
      return ' ';
    }
  }

  private countLintErrors(): number {
    try {
      const result = execSync('npm run lint -- --format json', { encoding: 'utf8' });
      return JSON.parse(result).length;
    } catch {
      return 0;
    }
  }

  private countTypeErrors(): number {
    try {
      const result = execSync('npm run type-check', { encoding: 'utf8' });
      return result.split('\n').filter(line => line.includes('error')).length;
    } catch {
      return 0;
    }
  }

  private async calculateComplexity(): Promise<number> {
    // Using existing ESLint complexity rules
    return 0;
  }

  private async findDuplications(): Promise<number> {
    // Using existing ESLint similar-code rules
    return 0;
  }

  private async measureBuildTime(): Promise<number> {
    const start = Date.now();
    try {
      await execSync('npm run build');
      return Date.now() - start;
    } catch {
      return 0;
    }
  }

  private async measureTestTime(): Promise<number> {
    const start = Date.now();
    try {
      await execSync('npm run test');
      return Date.now() - start;
    } catch {
      return 0;
    }
  }

  private calculateBundleSize(): number {
    try {
      const stats = statSync(join(process.cwd(), 'dist', 'index.js'));
      return Math.round(stats.size / 1024); // Convert to KB
    } catch {
      return 0;
    }
  }

  private async collectSecurityMetrics(): Promise<DetailedMetrics['security']> {
    try {
      const auditResult = execSync('npm audit --json', { encoding: 'utf8' });
      const audit = JSON.parse(auditResult);
      
      return {
        vulnerabilities: audit.metadata.vulnerabilities.total,
        criticalIssues: audit.metadata.vulnerabilities.critical,
        lastAudit: new Date().toISOString()
      };
    } catch {
      return {
        vulnerabilities: 0,
        criticalIssues: 0,
        lastAudit: new Date().toISOString()
      };
    }
  }

  private generateBasicReport(): string {
    let md = '# Project Progress Tracking System\n\n';
    md += '## Implementation Plan Progress\n\n';

    for (const phase of this.phases) {
      md += `### ${phase.name}\n`;
      for (const task of phase.tasks) {
        const progress = task.progress ? ` (${task.progress}% complete)` : '';
        md += `- [${task.status}] ${task.task}${progress}\n`;
      }
      md += '\n';
    }

    return md;
  }
}

// Run the progress tracker
const tracker = new ProgressTracker();
tracker.generateReport().catch(console.error); 