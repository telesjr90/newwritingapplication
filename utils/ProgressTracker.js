"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProgressTracker = void 0;
const progress_1 = require("../types/progress");
class ProgressTracker {
    constructor() {
        this.phases = new Map();
        this.tasks = new Map();
        this.progressHistory = [];
        this.initializeTracking();
    }
    initializeTracking() {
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
            status: progress_1.TaskStatus.IN_PROGRESS,
            progress: 0,
            subtasks: new Map()
        });
    }
    updateTaskProgress(taskId, progress) {
        const task = this.tasks.get(taskId);
        if (task) {
            task.progress = Math.min(100, Math.max(0, progress));
            this.recalculatePhaseProgress(task.phaseId);
            this.logProgress(task);
        }
    }
    recalculatePhaseProgress(phaseId) {
        const phase = this.phases.get(phaseId);
        if (phase) {
            const tasks = Array.from(this.tasks.values())
                .filter(task => task.phaseId === phaseId);
            const totalProgress = tasks.reduce((sum, task) => sum + task.progress, 0);
            phase.progress = totalProgress / tasks.length;
        }
    }
    logProgress(task) {
        this.progressHistory.push({
            timestamp: new Date(),
            taskId: task.id,
            progress: task.progress,
            status: task.status
        });
    }
    generateProgressReport() {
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
    generateProgressBar(progress) {
        const width = 20;
        const filled = Math.round((progress / 100) * width);
        const empty = width - filled;
        return `[${'█'.repeat(filled)}${'.'.repeat(empty)}]`;
    }
}
exports.ProgressTracker = ProgressTracker;
