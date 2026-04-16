"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TemplateAccessManager = void 0;
const errors_1 = require("../errors");
class TemplateAccessManager {
    constructor(store, userService, roleService, auditService) {
        this.store = store;
        this.userService = userService;
        this.roleService = roleService;
        this.auditService = auditService;
    }
    async checkAccess(templateId, userId, action) {
        try {
            // Get user's permissions
            const permissions = await this.getUserPermissions(templateId, userId);
            // Check if user has required permission
            const hasPermission = this.evaluatePermissions(permissions, action);
            // Check conditions if permission exists
            if (hasPermission) {
                await this.evaluateConditions(permissions, userId);
            }
            // Audit access check
            await this.auditService.logAccessCheck({
                templateId,
                userId,
                action,
                result: hasPermission,
                timestamp: new Date()
            });
            return hasPermission;
        }
        catch (error) {
            throw this.wrapError(error, templateId, userId);
        }
    }
    async grantAccess(templateId, grantConfig, grantedBy) {
        // Validate granter's permissions
        const canGrant = await this.checkAccess(templateId, grantedBy, 'manage_access');
        if (!canGrant) {
            throw new errors_1.AccessControlError('No permission to grant access');
        }
        const permission = {
            id: this.generatePermissionId(),
            templateId,
            ...grantConfig,
            metadata: {
                grantedBy,
                grantedAt: new Date(),
                audit: [{
                        action: 'grant',
                        timestamp: new Date(),
                        userId: grantedBy
                    }]
            }
        };
        // Validate permission configuration
        await this.validatePermission(permission);
        // Store permission
        await this.store.savePermission(permission);
        // Audit permission grant
        await this.auditService.logPermissionGrant(permission);
        return permission;
    }
    async revokeAccess(templateId, subjectId, revokedBy, reason) {
        // Validate revoker's permissions
        const canRevoke = await this.checkAccess(templateId, revokedBy, 'manage_access');
        if (!canRevoke) {
            throw new errors_1.AccessControlError('No permission to revoke access');
        }
        // Get existing permission
        const permission = await this.store.getPermission(templateId, subjectId);
        if (!permission) {
            throw new errors_1.AccessControlError('Permission not found');
        }
        // Update audit trail
        permission.metadata.audit.push({
            action: 'revoke',
            timestamp: new Date(),
            userId: revokedBy,
            reason
        });
        // Delete permission
        await this.store.deletePermission(permission.id);
        // Audit permission revocation
        await this.auditService.logPermissionRevoke({
            templateId,
            subjectId,
            revokedBy,
            reason,
            timestamp: new Date()
        });
    }
    async requestAccess(templateId, userId, requestedPermissions, reason) {
        const request = {
            id: this.generateRequestId(),
            templateId,
            userId,
            requestedPermissions,
            status: 'pending',
            metadata: {
                requestedAt: new Date(),
                reason
            }
        };
        // Store request
        await this.store.saveAccessRequest(request);
        // Notify approvers
        await this.notifyApprovers(request);
        return request;
    }
    async getUserPermissions(templateId, userId) {
        const [userPerms, rolePerms, teamPerms] = await Promise.all([
            // Direct user permissions
            this.store.getPermissionsBySubject('user', userId),
            // Role-based permissions
            this.getRolePermissions(userId),
            // Team-based permissions
            this.getTeamPermissions(userId)
        ]);
        return [...userPerms, ...rolePerms, ...teamPerms]
            .filter(perm => perm.templateId === templateId);
    }
    async getRolePermissions(userId) {
        const userRoles = await this.roleService.getUserRoles(userId);
        const rolePermissions = await Promise.all(userRoles.map(role => this.store.getPermissionsBySubject('role', role.id)));
        return rolePermissions.flat();
    }
    async getTeamPermissions(userId) {
        const userTeams = await this.userService.getUserTeams(userId);
        const teamPermissions = await Promise.all(userTeams.map(team => this.store.getPermissionsBySubject('team', team.id)));
        return teamPermissions.flat();
    }
    evaluatePermissions(permissions, action) {
        return permissions.some(permission => permission.permissions.some(perm => perm.action === action && this.evaluateConstraints(perm.constraints)));
    }
    evaluateConstraints(constraints) {
        if (!constraints?.length)
            return true;
        return constraints.every(constraint => {
            switch (constraint.type) {
                case 'time':
                    return this.evaluateTimeConstraint(constraint.value);
                case 'ip':
                    return this.evaluateIpConstraint(constraint.value);
                case 'environment':
                    return this.evaluateEnvironmentConstraint(constraint.value);
                case 'custom':
                    return this.evaluateCustomConstraint(constraint.value);
                default:
                    return false;
            }
        });
    }
    async evaluateConditions(permissions, userId) {
        for (const permission of permissions) {
            if (!permission.conditions?.length)
                continue;
            for (const condition of permission.conditions) {
                await this.evaluateCondition(condition, userId);
            }
        }
    }
    generatePermissionId() {
        return `perm_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }
    generateRequestId() {
        return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }
    async validatePermission(permission) {
        // Implement permission validation logic
        // Check for circular dependencies, invalid configurations, etc.
    }
    async notifyApprovers(request) {
        // Implement approver notification logic
    }
    wrapError(error, templateId, userId) {
        if (error instanceof errors_1.AccessControlError) {
            return error;
        }
        return new errors_1.AccessControlError(`Access control operation failed for template ${templateId}`, { cause: error, userId });
    }
}
exports.TemplateAccessManager = TemplateAccessManager;
