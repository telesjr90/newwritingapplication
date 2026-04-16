"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BeliefGraphUpdater = void 0;
class BeliefGraphUpdater {
    constructor(renderer, optimizer, config = {}) {
        this.isProcessing = false;
        this.updateTimer = null;
        this.lastUpdate = 0;
        this.throttledUpdate = () => {
            const now = Date.now();
            if (now - this.lastUpdate >= this.config.throttleDelay) {
                this.processUpdateQueue();
                this.lastUpdate = now;
            }
        };
        this.renderer = renderer;
        this.optimizer = optimizer;
        this.config = {
            updateInterval: 16, // ~60fps
            batchSize: 10,
            throttleDelay: 100,
            enableSmoothing: true,
            ...config
        };
        this.updateQueue = [];
    }
    startUpdates() {
        if (this.updateTimer)
            return;
        this.updateTimer = setInterval(() => {
            this.processUpdateQueue();
        }, this.config.updateInterval);
    }
    stopUpdates() {
        if (this.updateTimer) {
            clearInterval(this.updateTimer);
            this.updateTimer = null;
        }
    }
    queueNodeUpdate(type, node) {
        this.updateQueue.push({ type, data: node });
        this.throttledUpdate();
    }
    queueRelationUpdate(type, relation) {
        this.updateQueue.push({ type, data: relation });
        this.throttledUpdate();
    }
    async processUpdateQueue() {
        if (this.isProcessing || this.updateQueue.length === 0)
            return;
        this.isProcessing = true;
        const batch = this.updateQueue.splice(0, this.config.batchSize);
        try {
            // Group updates by type
            const updates = this.groupUpdates(batch);
            // Apply updates to the graph
            await this.applyUpdates(updates);
            // Optimize and re-render if needed
            if (batch.length > 0) {
                const viewport = this.getCurrentViewport();
                const optimized = this.optimizer.optimizeForViewport(updates.currentNodes, updates.currentRelations, viewport);
                this.renderer.render(optimized.beliefs, optimized.relations);
            }
        }
        catch (error) {
            console.error('Error processing updates:', error);
        }
        finally {
            this.isProcessing = false;
            // Process remaining updates if any
            if (this.updateQueue.length > 0) {
                this.throttledUpdate();
            }
        }
    }
    groupUpdates(batch) {
        const nodes = new Map();
        const relations = new Map();
        batch.forEach(update => {
            if (this.isBeliefNode(update.data)) {
                if (update.type === 'remove') {
                    nodes.delete(update.data.id);
                }
                else {
                    nodes.set(update.data.id, update.data);
                }
            }
            else {
                if (update.type === 'remove') {
                    relations.delete(update.data.id);
                }
                else {
                    relations.set(update.data.id, update.data);
                }
            }
        });
        return {
            currentNodes: Array.from(nodes.values()),
            currentRelations: Array.from(relations.values())
        };
    }
    async applyUpdates(updates) {
        if (this.config.enableSmoothing) {
            await this.smoothTransition(updates);
        }
    }
    async smoothTransition(updates) {
        // Implement smooth transition animation
        // This would interpolate between current and new positions
    }
    getCurrentViewport() {
        // Get current viewport information from renderer
        return {
            width: 800,
            height: 600,
            scale: 1,
            center: { x: 400, y: 300 }
        };
    }
    isBeliefNode(data) {
        return 'type' in data && 'context' in data;
    }
    dispose() {
        this.stopUpdates();
        this.updateQueue = [];
    }
}
exports.BeliefGraphUpdater = BeliefGraphUpdater;
