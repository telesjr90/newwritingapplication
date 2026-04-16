"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TemplateVersionManager = void 0;
const semver_1 = __importDefault(require("semver"));
const errors_1 = require("../errors");
class TemplateVersionManager {
    constructor(store, migrationEngine) {
        this.store = store;
        this.migrationEngine = migrationEngine;
    }
    async createVersion(template, previousVersion, metadata, options = {}) {
        try {
            // Generate new version number
            const newVersion = await this.generateVersion(template.id, previousVersion);
            // Calculate changes if previous version exists
            const changes = previousVersion
                ? await this.calculateChanges(template, previousVersion)
                : this.createInitialChanges(template);
            // Create migration if needed
            const migration = previousVersion
                ? await this.createMigration(template, previousVersion, newVersion)
                : undefined;
            // Create version object
            const version = {
                id: this.generateVersionId(template.id, newVersion),
                templateId: template.id,
                version: newVersion,
                changes,
                metadata: {
                    ...metadata,
                    timestamp: new Date()
                },
                state: {
                    status: options.publish ? 'published' : 'draft',
                    isLatest: true,
                    isStable: false
                },
                migration
            };
            // Validate version
            await this.validateVersion(version);
            // Update previous version's isLatest flag
            if (previousVersion) {
                await this.updatePreviousVersion(template.id, previousVersion);
            }
            // Store new version
            await this.store.saveVersion(version);
            return version;
        }
        catch (error) {
            throw this.wrapError(error, template.id);
        }
    }
    async compareVersions(templateId, version1, version2) {
        const [v1, v2] = await Promise.all([
            this.store.getVersion(templateId, version1),
            this.store.getVersion(templateId, version2)
        ]);
        if (!v1 || !v2) {
            throw new errors_1.VersioningError('Version not found');
        }
        return this.calculateChangesBetweenVersions(v1, v2);
    }
    async migrateToVersion(template, targetVersion) {
        const currentVersion = template.version;
        if (semver_1.default.eq(currentVersion, targetVersion)) {
            return template;
        }
        const migrationPath = await this.findMigrationPath(template.id, currentVersion, targetVersion);
        let migratedTemplate = { ...template };
        for (const step of migrationPath) {
            migratedTemplate = await this.migrationEngine.applyMigration(migratedTemplate, step);
        }
        return migratedTemplate;
    }
    async generateVersion(templateId, previousVersion) {
        if (!previousVersion) {
            return '1.0.0';
        }
        const versions = await this.store.listVersions(templateId);
        const latest = versions.reduce((max, v) => semver_1.default.gt(v.version, max) ? v.version : max, previousVersion);
        return semver_1.default.inc(latest, 'minor');
    }
    async calculateChanges(template, previousVersion) {
        const previousTemplate = await this.store.getTemplateAtVersion(template.id, previousVersion);
        if (!previousTemplate) {
            throw new errors_1.VersioningError('Previous version not found');
        }
        return {
            addedVariables: this.findAddedItems(previousTemplate.variables, template.variables, 'name'),
            removedVariables: this.findRemovedItems(previousTemplate.variables, template.variables, 'name'),
            modifiedVariables: this.findModifiedVariables(previousTemplate.variables, template.variables),
            addedPanels: this.findAddedItems(previousTemplate.panels, template.panels, 'id'),
            removedPanels: this.findRemovedItems(previousTemplate.panels, template.panels, 'id'),
            modifiedPanels: this.findModifiedPanels(previousTemplate.panels, template.panels),
            configChanges: this.findConfigChanges(previousTemplate.config, template.config)
        };
    }
    createInitialChanges(template) {
        return {
            addedVariables: template.variables.map(v => v.name),
            removedVariables: [],
            modifiedVariables: [],
            addedPanels: template.panels.map(p => p.id),
            removedPanels: [],
            modifiedPanels: [],
            configChanges: []
        };
    }
    async createMigration(template, fromVersion, toVersion) {
        const steps = await this.generateMigrationSteps(template, fromVersion, toVersion);
        return {
            fromVersion,
            toVersion,
            steps,
            validation: {
                rules: this.generateValidationRules(steps),
                onFailure: 'abort'
            }
        };
    }
    async generateMigrationSteps(template, fromVersion, toVersion) {
        const changes = await this.calculateChanges(template, fromVersion);
        const steps = [];
        // Generate steps for variable changes
        changes.addedVariables.forEach(name => {
            steps.push({
                type: 'add',
                target: `variables.${name}`,
                config: template.variables.find(v => v.name === name)
            });
        });
        // Generate steps for panel changes
        changes.modifiedPanels.forEach(panel => {
            steps.push({
                type: 'modify',
                target: `panels.${panel.id}`,
                config: {
                    changes: panel.changes
                }
            });
        });
        return steps;
    }
    generateVersionId(templateId, version) {
        return `${templateId}_v${version}`;
    }
    async validateVersion(version) {
        // Implement version validation logic
        if (!semver_1.default.valid(version.version)) {
            throw new errors_1.VersioningError('Invalid version number');
        }
        // Additional validation as needed
    }
    async updatePreviousVersion(templateId, version) {
        const previousVersion = await this.store.getVersion(templateId, version);
        if (previousVersion) {
            previousVersion.state.isLatest = false;
            await this.store.saveVersion(previousVersion);
        }
    }
    wrapError(error, templateId) {
        if (error instanceof errors_1.VersioningError) {
            return error;
        }
        return new errors_1.VersioningError(`Version creation failed for template ${templateId}`, {
            cause: error
        });
    }
}
exports.TemplateVersionManager = TemplateVersionManager;
