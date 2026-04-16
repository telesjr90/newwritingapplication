"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InMemoryInstanceStore = void 0;
// Example in-memory implementation
class InMemoryInstanceStore {
    constructor() {
        this.instances = new Map();
    }
    async saveInstance(instance) {
        this.instances.set(instance.id, instance);
    }
    async getInstance(id) {
        return this.instances.get(id) || null;
    }
    async findInstanceByName(name) {
        return Array.from(this.instances.values())
            .find(instance => instance.name === name) || null;
    }
    async listInstances(filter) {
        let instances = Array.from(this.instances.values());
        if (filter) {
            instances = instances.filter(instance => {
                if (filter.templateId && instance.templateId !== filter.templateId)
                    return false;
                if (filter.environment && instance.metadata.environment !== filter.environment)
                    return false;
                if (filter.tags && !filter.tags.every(tag => instance.metadata.tags?.includes(tag)))
                    return false;
                if (filter.status && instance.status.state !== filter.status)
                    return false;
                if (filter.createdBy && instance.metadata.createdBy !== filter.createdBy)
                    return false;
                if (filter.createdAfter && instance.metadata.created < filter.createdAfter)
                    return false;
                if (filter.createdBefore && instance.metadata.created > filter.createdBefore)
                    return false;
                return true;
            });
        }
        return instances;
    }
    async deleteInstance(id) {
        this.instances.delete(id);
    }
}
exports.InMemoryInstanceStore = InMemoryInstanceStore;
