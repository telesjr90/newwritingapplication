"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SecurityContext = void 0;
class SecurityContext {
    constructor() {
        this.roles = new Map();
        this.resources = new Map();
        this.userRoles = new Map();
        this.resourceStates = new Map();
        this.sessionTokens = new Map();
        this.initializeDefaultRoles();
    }
    initializeDefaultRoles() {
        this.addRole({
            id: 'admin',
            name: 'Administrator',
            permissions: ['*'],
            level: 100
        });
        this.addRole({
            id: 'user',
            name: 'Standard User',
            permissions: ['read', 'write'],
            level: 10
        });
        this.addRole({
            id: 'guest',
            name: 'Guest',
            permissions: ['read'],
            level: 1
        });
    }
    addRole(role) {
        this.roles.set(role.id, role);
    }
    addResource(resource) {
        this.resources.set(resource.id, resource);
    }
    assignUserRole(userId, roleId) {
        if (!this.userRoles.has(userId)) {
            this.userRoles.set(userId, new Set());
        }
        this.userRoles.get(userId).add(roleId);
    }
    async getUserRole(userId) {
        return Array.from(this.userRoles.get(userId) || []);
    }
    async getRequiredPermissions(resourceId, action) {
        const resource = this.resources.get(resourceId);
        return resource?.requiredPermissions.get(action) || [];
    }
    async checkAuthorization(userId, resourceId, action) {
        const userRoles = this.userRoles.get(userId);
        if (!userRoles)
            return false;
        const resource = this.resources.get(resourceId);
        if (!resource)
            return false;
        const requiredPermissions = resource.requiredPermissions.get(action) || [];
        const userPermissions = this.getUserPermissions(Array.from(userRoles));
        return requiredPermissions.every(permission => userPermissions.includes(permission) || userPermissions.includes('*'));
    }
    getUserPermissions(roleIds) {
        const permissions = new Set();
        roleIds.forEach(roleId => {
            const role = this.roles.get(roleId);
            if (role) {
                role.permissions.forEach(p => permissions.add(p));
            }
        });
        return Array.from(permissions);
    }
    async createSession(userId) {
        const token = this.generateSessionToken();
        this.sessionTokens.set(token, {
            userId,
            expires: Date.now() + 24 * 60 * 60 * 1000 // 24 hours
        });
        return token;
    }
    async validateSession(token) {
        const session = this.sessionTokens.get(token);
        if (!session || session.expires < Date.now()) {
            this.sessionTokens.delete(token);
            return null;
        }
        return session.userId;
    }
    async getResourceState(resourceId) {
        return this.resourceStates.get(resourceId)?.data;
    }
    async setResourceState(resourceId, state) {
        this.resourceStates.set(resourceId, {
            id: resourceId,
            timestamp: Date.now(),
            data: state
        });
    }
    generateSessionToken() {
        return Math.random().toString(36).substring(2) +
            Date.now().toString(36);
    }
    clearExpiredSessions() {
        const now = Date.now();
        for (const [token, session] of this.sessionTokens) {
            if (session.expires < now) {
                this.sessionTokens.delete(token);
            }
        }
    }
    dispose() {
        this.roles.clear();
        this.resources.clear();
        this.userRoles.clear();
        this.resourceStates.clear();
        this.sessionTokens.clear();
    }
}
exports.SecurityContext = SecurityContext;
