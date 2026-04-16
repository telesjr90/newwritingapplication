"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LoadBalancer = void 0;
class LoadBalancer {
    constructor(config = {}) {
        this.healthCheckInterval = null;
        this.currentWorkerIndex = 0;
        this.config = {
            strategy: 'adaptive',
            maxWorkers: navigator.hardwareConcurrency || 4,
            healthCheckInterval: 30000, // 30 seconds
            failureThreshold: 0.1, // 10% error rate
            recoveryInterval: 300000, // 5 minutes
            ...config
        };
        this.workers = new Map();
        this.stats = new Map();
        this.initialize();
    }
    initialize() {
        this.initializeWorkers();
        this.startHealthChecks();
    }
    initializeWorkers() {
        for (let i = 0; i < this.config.maxWorkers; i++) {
            this.addWorker();
        }
    }
    addWorker() {
        const id = `worker-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        const worker = new Worker('path/to/worker.js');
        worker.onmessage = (event) => this.handleWorkerMessage(id, event);
        worker.onerror = (error) => this.handleWorkerError(id, error);
        this.workers.set(id, worker);
        this.stats.set(id, {
            id,
            active: true,
            connections: 0,
            lastResponse: Date.now(),
            avgResponseTime: 0,
            errorRate: 0,
            load: 0,
            weight: 1
        });
    }
    async dispatch(task) {
        const workerId = await this.selectWorker();
        if (!workerId) {
            throw new Error('No available workers');
        }
        const worker = this.workers.get(workerId);
        const stats = this.stats.get(workerId);
        stats.connections++;
        const startTime = Date.now();
        try {
            const result = await this.executeTask(worker, task);
            this.updateStats(workerId, Date.now() - startTime, true);
            return result;
        }
        catch (error) {
            this.updateStats(workerId, Date.now() - startTime, false);
            throw error;
        }
        finally {
            stats.connections--;
        }
    }
    async selectWorker() {
        const availableWorkers = Array.from(this.stats.entries())
            .filter(([_, stats]) => stats.active);
        if (availableWorkers.length === 0)
            return null;
        switch (this.config.strategy) {
            case 'round-robin':
                return this.selectRoundRobin(availableWorkers);
            case 'least-connections':
                return this.selectLeastConnections(availableWorkers);
            case 'weighted':
                return this.selectWeighted(availableWorkers);
            case 'adaptive':
                return this.selectAdaptive(availableWorkers);
            default:
                return availableWorkers[0][0];
        }
    }
    selectRoundRobin(workers) {
        const worker = workers[this.currentWorkerIndex];
        this.currentWorkerIndex = (this.currentWorkerIndex + 1) % workers.length;
        return worker[0];
    }
    selectLeastConnections(workers) {
        return workers.reduce((min, curr) => curr[1].connections < min[1].connections ? curr : min)[0];
    }
    selectWeighted(workers) {
        const totalWeight = workers.reduce((sum, [_, stats]) => sum + stats.weight, 0);
        let random = Math.random() * totalWeight;
        for (const [id, stats] of workers) {
            random -= stats.weight;
            if (random <= 0)
                return id;
        }
        return workers[0][0];
    }
    selectAdaptive(workers) {
        return workers.reduce((best, curr) => {
            const score = this.calculateAdaptiveScore(curr[1]);
            const bestScore = this.calculateAdaptiveScore(best[1]);
            return score > bestScore ? curr : best;
        })[0];
    }
    calculateAdaptiveScore(stats) {
        return ((1 - stats.errorRate) *
            (1 - stats.load) *
            (1 / (stats.avgResponseTime + 1)) *
            stats.weight);
    }
    async executeTask(worker, task) {
        return new Promise((resolve, reject) => {
            const messageId = Date.now().toString();
            const timeout = setTimeout(() => {
                reject(new Error('Worker timeout'));
            }, 30000);
            const handler = (event) => {
                if (event.data.id === messageId) {
                    clearTimeout(timeout);
                    worker.removeEventListener('message', handler);
                    resolve(event.data.result);
                }
            };
            worker.addEventListener('message', handler);
            worker.postMessage({ id: messageId, task });
        });
    }
    updateStats(workerId, responseTime, success) {
        const stats = this.stats.get(workerId);
        // Update average response time
        stats.avgResponseTime = (stats.avgResponseTime * 0.9) + (responseTime * 0.1);
        // Update error rate
        stats.errorRate = stats.errorRate * 0.9 + (!success ? 0.1 : 0);
        // Update last response time
        stats.lastResponse = Date.now();
        // Update load
        stats.load = stats.connections / this.config.maxWorkers;
        // Check if worker should be marked as inactive
        if (stats.errorRate > this.config.failureThreshold) {
            stats.active = false;
            setTimeout(() => {
                stats.active = true;
                stats.errorRate = 0;
            }, this.config.recoveryInterval);
        }
    }
    startHealthChecks() {
        this.healthCheckInterval = setInterval(() => {
            this.performHealthChecks();
        }, this.config.healthCheckInterval);
    }
    async performHealthChecks() {
        for (const [id, worker] of this.workers) {
            try {
                await this.executeTask(worker, { type: 'health-check' });
                this.updateStats(id, 0, true);
            }
            catch (error) {
                this.updateStats(id, 0, false);
            }
        }
    }
    getWorkerStats() {
        return new Map(this.stats);
    }
    setWorkerWeight(workerId, weight) {
        const stats = this.stats.get(workerId);
        if (stats) {
            stats.weight = Math.max(0, weight);
        }
    }
    dispose() {
        if (this.healthCheckInterval) {
            clearInterval(this.healthCheckInterval);
            this.healthCheckInterval = null;
        }
        this.workers.forEach(worker => worker.terminate());
        this.workers.clear();
        this.stats.clear();
    }
}
exports.LoadBalancer = LoadBalancer;
