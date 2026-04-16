"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InMemorySharingStore = void 0;
// Example in-memory implementation
class InMemorySharingStore {
    constructor() {
        this.shares = new Map();
    }
    async saveSharedDashboard(dashboard) {
        this.shares.set(dashboard.id, dashboard);
    }
    async getSharedDashboard(id) {
        return this.shares.get(id) || null;
    }
    async listSharedDashboards(filter) {
        let shares = Array.from(this.shares.values());
        if (filter) {
            shares = shares.filter(share => {
                if (filter.originalId && share.originalId !== filter.originalId)
                    return false;
                if (filter.type && share.type !== filter.type)
                    return false;
                if (filter.status && share.status !== filter.status)
                    return false;
                if (filter.createdAfter && share.created < filter.createdAfter)
                    return false;
                if (filter.createdBefore && share.created > filter.createdBefore)
                    return false;
                if (filter.expiresAfter && share.expires && share.expires < filter.expiresAfter)
                    return false;
                if (filter.expiresBefore && share.expires && share.expires > filter.expiresBefore)
                    return false;
                return true;
            });
        }
        return shares;
    }
    async deleteSharedDashboard(id) {
        this.shares.delete(id);
    }
}
exports.InMemorySharingStore = InMemorySharingStore;
