"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DashboardSharing = void 0;
const crypto_1 = require("crypto");
const errors_1 = require("../errors");
class DashboardSharing {
    constructor(store, dashboardService, accessControl) {
        this.store = store;
        this.dashboardService = dashboardService;
        this.accessControl = accessControl;
    }
    async share(dashboard, config, userId) {
        try {
            // Validate sharing configuration
            await this.validateSharingConfig(dashboard, config, userId);
            // Create shared dashboard
            const sharedDashboard = {
                id: this.generateShareId(),
                originalId: dashboard.id,
                type: config.type,
                config: this.sanitizeConfig(config),
                accessToken: await this.generateAccessToken(config),
                created: new Date(),
                expires: config.expiration,
                accessCount: 0,
                status: 'active'
            };
            // Create snapshot if needed
            if (config.type === 'snapshot') {
                sharedDashboard.snapshot = await this.createSnapshot(dashboard, userId);
            }
            // Store shared dashboard
            await this.store.saveSharedDashboard(sharedDashboard);
            // Notify recipients if specified
            if (config.recipients?.length) {
                await this.notifyRecipients(sharedDashboard, config.recipients);
            }
            return sharedDashboard;
        }
        catch (error) {
            throw this.wrapError(error, dashboard.id, config);
        }
    }
    async getSharedDashboard(shareId, accessToken) {
        const shared = await this.store.getSharedDashboard(shareId);
        if (!shared) {
            throw new errors_1.SharingError('Shared dashboard not found');
        }
        // Validate access token
        if (!await this.validateAccessToken(accessToken, shared)) {
            throw new errors_1.SharingError('Invalid access token');
        }
        // Check expiration
        if (this.isExpired(shared)) {
            throw new errors_1.SharingError('Share has expired');
        }
        // Update access statistics
        await this.updateAccessStats(shared);
        return shared;
    }
    async revokeShare(shareId, userId) {
        const shared = await this.store.getSharedDashboard(shareId);
        if (!shared) {
            throw new errors_1.SharingError('Shared dashboard not found');
        }
        // Verify revocation permissions
        await this.verifyRevocationPermissions(shared, userId);
        // Update status and store
        shared.status = 'revoked';
        await this.store.saveSharedDashboard(shared);
    }
    async createSnapshot(dashboard, userId) {
        // Create snapshot of current dashboard state
        const panels = await Promise.all(dashboard.panels.map(async (panel) => ({
            id: panel.id,
            type: panel.type,
            data: panel.data,
            queryResults: await this.dashboardService.executeQueries(panel)
        })));
        return {
            timestamp: new Date(),
            data: dashboard.data,
            panels,
            variables: dashboard.variables,
            metadata: {
                creator: userId,
                created: new Date(),
                version: dashboard.version,
                datasourceVersions: await this.getDatasourceVersions(dashboard)
            }
        };
    }
    async validateSharingConfig(dashboard, config, userId) {
        // Check user permissions
        const canShare = await this.accessControl.canShareDashboard(dashboard.id, userId);
        if (!canShare) {
            throw new errors_1.SharingError('User does not have sharing permissions');
        }
        // Validate expiration
        if (config.expiration && config.expiration <= new Date()) {
            throw new errors_1.SharingError('Expiration date must be in the future');
        }
        // Validate permissions
        if (config.permissions.edit && !await this.accessControl.canEditDashboard(dashboard.id, userId)) {
            throw new errors_1.SharingError('Cannot grant edit permissions');
        }
        // Validate panel restrictions
        if (config.permissions.allowedPanels) {
            const invalidPanels = config.permissions.allowedPanels.filter(id => !dashboard.panels.find(p => p.id === id));
            if (invalidPanels.length > 0) {
                throw new errors_1.SharingError(`Invalid panel IDs: ${invalidPanels.join(', ')}`);
            }
        }
    }
    sanitizeConfig(config) {
        // Remove sensitive data from config
        const sanitized = { ...config };
        delete sanitized.password;
        return sanitized;
    }
    async generateAccessToken(config) {
        const tokenData = (0, crypto_1.randomBytes)(32);
        if (config.password) {
            const salt = (0, crypto_1.randomBytes)(16);
            const hash = await this.hashPassword(config.password, salt);
            return Buffer.concat([tokenData, salt, hash]).toString('base64');
        }
        return tokenData.toString('base64');
    }
    async validateAccessToken(token, shared) {
        // Implement token validation logic
        return true; // Placeholder
    }
    async hashPassword(password, salt) {
        return new Promise((resolve, reject) => {
            (0, crypto_1.createHash)('sha256')
                .update(password)
                .update(salt)
                .digest((err, hash) => {
                if (err)
                    reject(err);
                else
                    resolve(hash);
            });
        });
    }
    generateShareId() {
        return `share_${Date.now()}_${(0, crypto_1.randomBytes)(4).toString('hex')}`;
    }
    isExpired(shared) {
        return shared.expires ? shared.expires <= new Date() : false;
    }
    async updateAccessStats(shared) {
        shared.lastAccessed = new Date();
        shared.accessCount += 1;
        await this.store.saveSharedDashboard(shared);
    }
    async getDatasourceVersions(dashboard) {
        const versions = {};
        for (const panel of dashboard.panels) {
            if (panel.datasource) {
                versions[panel.datasource.uid] = await this.dashboardService
                    .getDatasourceVersion(panel.datasource.uid);
            }
        }
        return versions;
    }
    async notifyRecipients(shared, recipients) {
        // Implement notification logic
        // This could send emails, notifications, etc.
    }
    wrapError(error, dashboardId, config) {
        if (error instanceof errors_1.SharingError) {
            return error;
        }
        return new errors_1.SharingError(`Failed to share dashboard ${dashboardId}`, {
            cause: error,
            type: config.type
        });
    }
}
exports.DashboardSharing = DashboardSharing;
