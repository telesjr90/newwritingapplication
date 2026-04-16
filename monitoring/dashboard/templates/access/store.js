"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InMemoryAccessControlStore = void 0;
// Example in-memory implementation
class InMemoryAccessControlStore {
    constructor() {
        this.permissions = new Map();
        this.requests = new Map();
    }
    async savePermission(permission) {
        this.permissions.set(permission.id, permission);
    }
    async getPermission(templateId, subjectId) {
        return Array.from(this.permissions.values())
            .find(p => p.templateId === templateId && p.subjectId === subjectId) || null;
    }
    async getPermissionsBySubject(subjectType, subjectId) {
        return Array.from(this.permissions.values())
            .filter(p => p.subjectType === subjectType && p.subjectId === subjectId);
    }
    async deletePermission(id) {
        this.permissions.delete(id);
    }
    async saveAccessRequest(request) {
        this.requests.set(request.id, request);
    }
    async getAccessRequest(id) {
        return this.requests.get(id) || null;
    }
    async listAccessRequests(filter) {
        let requests = Array.from(this.requests.values());
        if (filter) {
            requests = requests.filter(request => {
                if (filter.templateId && request.templateId !== filter.templateId)
                    return false;
                if (filter.userId && request.userId !== filter.userId)
                    return false;
                if (filter.status && request.status !== filter.status)
                    return false;
                if (filter.requestedAfter && request.metadata.requestedAt < filter.requestedAfter)
                    return false;
                if (filter.requestedBefore && request.metadata.requestedAt > filter.requestedBefore)
                    return false;
                return true;
            });
        }
        return requests;
    }
    async updateAccessRequest(request) {
        this.requests.set(request.id, request);
    }
}
exports.InMemoryAccessControlStore = InMemoryAccessControlStore;
