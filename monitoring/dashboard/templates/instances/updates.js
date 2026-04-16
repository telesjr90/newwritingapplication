"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InstanceUpdateManager = void 0;
const errors_1 = require("../errors");
class InstanceUpdateManager {
    constructor(instanceManager, templateStore, instanceStore) {
        this.instanceManager = instanceManager;
        this.templateStore = templateStore;
        this.instanceStore = instanceStore;
    }
    async updateInstance(instanceId, updates, options = {}, userId) {
        // Fetch current instance
        const currentInstance = await this.instanceStore.getInstance(instanceId);
        if (!currentInstance) {
            throw new errors_1.ValidationError(`Instance not found: ${instanceId}`);
        }
        // Fetch template
        const template = await this.templateStore.getTemplate(currentInstance.templateId);
        if (!template) {
            throw new errors_1.ValidationError(`Template not found: ${currentInstance.templateId}`);
        }
        try {
            // Validate updates
            const validation = await this.validateUpdates(currentInstance, updates, template);
            if (!validation.isValid && !options.force) {
                throw new errors_1.UpdateError('Update validation failed', validation.errors);
            }
            // Calculate changes
            const changes = this.calculateChanges(currentInstance, updates);
            // Create updated instance
            const updatedInstance = await this.createUpdatedInstance(currentInstance, updates, changes, template, options, userId);
            // Store update if not dry run
            if (!options.dryRun) {
                await this.storeUpdate(updatedInstance, changes, options);
            }
            return {
                instance: updatedInstance,
                changes,
                validation
            };
        }
        catch (error) {
            throw this.wrapError(error, instanceId, updates);
        }
    }
    async validateUpdates(instance, updates, template) {
        const errors = [];
        const warnings = [];
        // Validate values if present
        if (updates.values) {
            const mergedValues = { ...instance.values, ...updates.values };
            const valueErrors = await this.validateValues(template, mergedValues);
            errors.push(...valueErrors);
        }
        // Validate name if present
        if (updates.name && updates.name !== instance.name) {
            try {
                await this.validateInstanceName(updates.name);
            }
            catch (error) {
                errors.push(error.message);
            }
        }
        // Check for breaking changes
        const breakingChanges = this.detectBreakingChanges(instance, updates);
        warnings.push(...breakingChanges);
        return {
            isValid: errors.length === 0,
            errors,
            warnings
        };
    }
    calculateChanges(instance, updates) {
        const changes = {
            valueChanges: [],
            metadataChanges: [],
            configChanges: []
        };
        // Track value changes
        if (updates.values) {
            for (const [key, value] of Object.entries(updates.values)) {
                if (!this.isEqual(instance.values[key], value)) {
                    changes.valueChanges.push({
                        field: key,
                        oldValue: instance.values[key],
                        newValue: value
                    });
                }
            }
        }
        // Track metadata changes
        if (updates.metadata) {
            for (const [key, value] of Object.entries(updates.metadata)) {
                if (!this.isEqual(instance.metadata[key], value)) {
                    changes.metadataChanges.push({
                        field: key,
                        oldValue: instance.metadata[key],
                        newValue: value
                    });
                }
            }
        }
        return changes;
    }
    async createUpdatedInstance(currentInstance, updates, changes, template, options, userId) {
        // Create new version of the instance
        const updatedInstance = {
            ...currentInstance,
            values: {
                ...currentInstance.values,
                ...updates.values
            },
            metadata: {
                ...currentInstance.metadata,
                ...updates.metadata,
                updated: new Date(),
                updatedBy: userId
            },
            status: this.updateInstanceStatus(currentInstance.status, changes)
        };
        // Process template with updated values
        if (updates.values || !options.preserveState) {
            updatedInstance.processed = await this.instanceManager.processor.process(template, updatedInstance.values);
        }
        return updatedInstance;
    }
    updateInstanceStatus(currentStatus, changes) {
        return {
            ...currentStatus,
            state: changes.valueChanges.length > 0 ? 'draft' : currentStatus.state,
            lastSync: new Date(),
            validationStatus: {
                isValid: true,
                errors: [],
                lastValidated: new Date()
            }
        };
    }
    async storeUpdate(instance, changes, options) {
        // Store the updated instance
        await this.instanceStore.saveInstance(instance);
        // Store update history if tracking is enabled
        if (this.instanceStore.trackHistory) {
            await this.instanceStore.saveHistory({
                instanceId: instance.id,
                timestamp: new Date(),
                changes,
                comment: options.comment
            });
        }
    }
    detectBreakingChanges(instance, updates) {
        const warnings = [];
        // Check for changes that might affect dependent systems
        if (updates.values) {
            for (const [key, value] of Object.entries(updates.values)) {
                if (this.isBreakingChange(key, instance.values[key], value)) {
                    warnings.push(`Breaking change detected in ${key}`);
                }
            }
        }
        return warnings;
    }
    isBreakingChange(key, oldValue, newValue) {
        // Add logic to detect breaking changes based on your requirements
        // Example: Check for type changes, significant value changes, etc.
        if (typeof oldValue !== typeof newValue)
            return true;
        if (Array.isArray(oldValue) !== Array.isArray(newValue))
            return true;
        return false;
    }
    isEqual(a, b) {
        return JSON.stringify(a) === JSON.stringify(b);
    }
    wrapError(error, instanceId, updates) {
        if (error instanceof errors_1.ValidationError || error instanceof errors_1.UpdateError) {
            return error;
        }
        return new errors_1.UpdateError('Instance update failed', {
            error,
            instanceId,
            updates: Object.keys(updates)
        });
    }
}
exports.InstanceUpdateManager = InstanceUpdateManager;
