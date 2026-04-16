"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InMemoryVersionStore = void 0;
// Example in-memory implementation
class InMemoryVersionStore {
    constructor() {
        this.versions = new Map();
        this.templates = new Map();
    }
    async saveVersion(version) {
        const key = this.getVersionKey(version.templateId, version.version);
        this.versions.set(key, version);
    }
    async getVersion(templateId, version) {
        const key = this.getVersionKey(templateId, version);
        return this.versions.get(key) || null;
    }
    async getTemplateAtVersion(templateId, version) {
        return this.templates.get(this.getVersionKey(templateId, version)) || null;
    }
    async listVersions(templateId, filter) {
        const versions = Array.from(this.versions.values())
            .filter(v => v.templateId === templateId);
        if (filter) {
            return versions.filter(version => {
                if (filter.status && version.state.status !== filter.status)
                    return false;
                if (filter.author && version.metadata.author !== filter.author)
                    return false;
                if (filter.createdAfter && version.metadata.timestamp < filter.createdAfter)
                    return false;
                if (filter.createdBefore && version.metadata.timestamp > filter.createdBefore)
                    return false;
                if (filter.isStable !== undefined && version.state.isStable !== filter.isStable)
                    return false;
                if (filter.tags && !filter.tags.every(tag => version.metadata.tags?.includes(tag)))
                    return false;
                return true;
            });
        }
        return versions;
    }
    async deleteVersion(templateId, version) {
        const key = this.getVersionKey(templateId, version);
        this.versions.delete(key);
        this.templates.delete(key);
    }
    getVersionKey(templateId, version) {
        return `${templateId}:${version}`;
    }
}
exports.InMemoryVersionStore = InMemoryVersionStore;
