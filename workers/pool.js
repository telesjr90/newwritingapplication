"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.workerPool = void 0;
const config_1 = require("../logging/config");
const monitor_1 = require("../performance/monitor");
const optimizations_1 = require("../performance/optimizations");
class WorkerPool {
    constructor() {
        this.workers = [];
        this.taskQueue = [];
        this.activeWorkers = new Set();
        this.workerCount = (0, optimizations_1.optimizeWorkerCount)();
        this.initializeWorkers();
    }
    initializeWorkers() {
        for (let i = 0; i < this.workerCount; i++) {
            const worker = new Worker(new URL('./analyzer.worker.ts', import.meta.url));
            worker.onmessage = (event) => {
                this.handleWorkerMessage(worker, event.data);
            };
            worker.onerror = (error) => {
                this.handleWorkerError(worker, error);
            };
            this.workers.push(worker);
        }
        config_1.logging.info('Worker pool initialized', { workerCount: this.workerCount });
    }
    async processTask(message) {
        monitor_1.performanceMonitor.startMeasurement(`worker-task-${message.id}`);
        return new Promise((resolve, reject) => {
            this.taskQueue.push({ message, resolve, reject });
            this.assignTasks();
        });
    }
    assignTasks() {
        while (this.taskQueue.length > 0 && this.activeWorkers.size < this.workers.length) {
            const availableWorker = this.workers.find(w => !this.activeWorkers.has(w));
            if (!availableWorker)
                break;
            const task = this.taskQueue.shift();
            if (!task)
                break;
            this.activeWorkers.add(availableWorker);
            availableWorker.postMessage(task.message);
            config_1.logging.debug('Task assigned to worker', {
                taskId: task.message.id,
                workerId: this.workers.indexOf(availableWorker)
            });
        }
    }
    handleWorkerMessage(worker, response) {
        this.activeWorkers.delete(worker);
        monitor_1.performanceMonitor.endMeasurement(`worker-task-${response.id}`);
        const task = this.taskQueue.find(t => t.message.id === response.id);
        if (task) {
            if (response.error) {
                task.reject(new Error(response.error));
            }
            else {
                task.resolve(response.result);
            }
        }
        this.assignTasks();
    }
    handleWorkerError(worker, error) {
        config_1.logging.error('Worker error', {
            error,
            workerId: this.workers.indexOf(worker)
        });
        this.activeWorkers.delete(worker);
        this.replaceWorker(worker);
        this.assignTasks();
    }
    replaceWorker(failedWorker) {
        const index = this.workers.indexOf(failedWorker);
        failedWorker.terminate();
        const newWorker = new Worker(new URL('./analyzer.worker.ts', import.meta.url));
        newWorker.onmessage = (event) => this.handleWorkerMessage(newWorker, event.data);
        newWorker.onerror = (error) => this.handleWorkerError(newWorker, error);
        this.workers[index] = newWorker;
        config_1.logging.info('Worker replaced', { workerId: index });
    }
    terminate() {
        this.workers.forEach(worker => worker.terminate());
        this.workers = [];
        this.taskQueue = [];
        this.activeWorkers.clear();
        config_1.logging.info('Worker pool terminated');
    }
}
exports.workerPool = new WorkerPool();
