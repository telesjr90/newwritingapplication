import { Phase, Task, Progress, TaskStatus } from '@/utils/types/progress';

export class ProgressTracker {
  private phases: Map<string, Phase> = new Map();
  private tasks: Map<string, Task> = new Map();
  private progressHistory: Progress[] = [];

  constructor() {
    this.initializeTracking();
  }

  private initializeTracking(): void {
    // Initialize phases
    this.phases.set('core_analysis', {
      id: 'core_analysis',
      name: 'Core Analysis Features',
      progress: 0,
      tasks: [],
      startDate: new Date(),
      targetDate: new Date()
    });

    // Initialize tasks
    this.tasks.set('belief_system', {
      id: 'belief_system',
      phaseId: 'core_analysis',
      name: 'Belief System Analysis',
      status: TaskStatus.IN_PROGRESS,
      progress: 0,
      subtasks: new Map()
    });
  }

  public updateTaskProgress(taskId: string, progress: number): void {
    const task = this.tasks.get(taskId);
    if (task) {
      task.progress = Math.min(100, Math.max(0, progress));
      this.recalculatePhaseProgress(task.phaseId);
      this.logProgress(task);
    }
  }

  private recalculatePhaseProgress(phaseId: string): void {
    const phase = this.phases.get(phaseId);
    if (phase) {
      const tasks = Array.from(this.tasks.values())
        .filter(task => task.phaseId === phaseId);
      
      const totalProgress = tasks.reduce((sum, task) => sum + task.progress, 0);
      phase.progress = totalProgress / tasks.length;
    }
  }

  private logProgress(task: Task): void {
    this.progressHistory.push({
      timestamp: new Date(),
      taskId: task.id,
      progress: task.progress,
      status: task.status
    });
  }

  public generateProgressReport(): string {
    let report = '# Progress Report\n\n';
    
    for (const [phaseId, phase] of this.phases) {
      report += `## ${phase.name} (${phase.progress.toFixed(1)}%)\n`;
      
      const phaseTasks = Array.from(this.tasks.values())
        .filter(task => task.phaseId === phaseId);
      
      for (const task of phaseTasks) {
        const progressBar = this.generateProgressBar(task.progress);
        report += `- ${task.name}: ${progressBar} ${task.progress.toFixed(1)}%\n`;
      }
      
      report += '\n';
    }
    
    return report;
  }

  private generateProgressBar(progress: number): string {
    const width = 20;
    const filled = Math.round((progress / 100) * width);
    const empty = width - filled;
    
    return `[${'█'.repeat(filled)}${'.'.repeat(empty)}]`;
  }
} 
