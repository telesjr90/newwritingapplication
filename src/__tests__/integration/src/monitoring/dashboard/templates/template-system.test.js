"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const system_1 = require("../../system");
const store_1 = require("../../store");
const store_2 = require("../../access/store");
const store_3 = require("../../versioning/store");
describe('Template System Integration', () => {
    let system;
    let templateStore;
    let accessStore;
    let versionStore;
    beforeEach(() => {
        templateStore = new store_1.InMemoryTemplateStore();
        accessStore = new store_2.InMemoryAccessControlStore();
        versionStore = new store_3.InMemoryVersionStore();
        system = new system_1.TemplateSystem({
            templateStore,
            accessStore,
            versionStore,
            userService: {
                getCurrentUser: () => Promise.resolve({ id: 'test-user', roles: ['admin'] })
            }
        });
    });
    describe('Template Lifecycle', () => {
        it('should create, process, and update templates', async () => {
            // Create template
            const template = {
                id: 'test-template',
                version: '1.0.0',
                variables: [
                    {
                        name: 'service',
                        type: 'string',
                        required: true
                    },
                    {
                        name: 'threshold',
                        type: 'number',
                        default: 80
                    }
                ],
                panels: [
                    {
                        id: 'panel-1',
                        type: 'graph',
                        title: '${service} Metrics',
                        config: {
                            query: 'metrics.${service}.value',
                            threshold: '${threshold}'
                        }
                    }
                ]
            };
            const created = await system.createTemplate(template, 'test-user');
            expect(created.id).toBe(template.id);
            // Process template
            const processed = await system.processTemplate(template.id, {
                service: 'test-service'
            });
            expect(processed.variables.service).toBe('test-service');
            expect(processed.variables.threshold).toBe(80);
            expect(processed.panels[0].title).toBe('test-service Metrics');
            // Update template
            const updated = await system.updateTemplate(template.id, {
                panels: [
                    ...template.panels,
                    {
                        id: 'panel-2',
                        type: 'table',
                        title: '${service} Details'
                    }
                ]
            });
            expect(updated.panels).toHaveLength(2);
        });
        it('should handle template instances with versioning', async () => {
            // Create template
            const template = await system.createTemplate({
                id: 'versioned-template',
                version: '1.0.0',
                variables: [
                    {
                        name: 'environment',
                        type: 'string',
                        required: true
                    }
                ],
                panels: []
            }, 'test-user');
            // Create instance
            const instance = await system.createInstance(template.id, {
                environment: 'production'
            });
            expect(instance.templateVersion).toBe('1.0.0');
            // Update template
            const updatedTemplate = await system.updateTemplate(template.id, {
                variables: [
                    ...template.variables,
                    {
                        name: 'region',
                        type: 'string',
                        default: 'us-east-1'
                    }
                ]
            });
            expect(updatedTemplate.version).toBe('1.1.0');
            // Verify instance still uses old version
            const oldInstance = await system.getInstance(instance.id);
            expect(oldInstance.templateVersion).toBe('1.0.0');
            // Upgrade instance
            const upgradedInstance = await system.upgradeInstance(instance.id, '1.1.0');
            expect(upgradedInstance.templateVersion).toBe('1.1.0');
            expect(upgradedInstance.values.region).toBe('us-east-1');
        });
    });
    describe('Access Control Integration', () => {
        it('should enforce access controls across operations', async () => {
            // Create template with restricted access
            const template = await system.createTemplate({
                id: 'restricted-template',
                version: '1.0.0',
                variables: [],
                panels: []
            }, 'admin-user');
            // Grant specific permissions
            await system.grantAccess(template.id, {
                subjectType: 'user',
                subjectId: 'regular-user',
                permissions: [{ action: 'view' }]
            }, 'admin-user');
            // Verify access
            const canView = await system.checkAccess(template.id, 'regular-user', 'view');
            expect(canView).toBe(true);
            const canEdit = await system.checkAccess(template.id, 'regular-user', 'edit');
            expect(canEdit).toBe(false);
            // Attempt unauthorized operation
            await expect(system.updateTemplate(template.id, {}, 'regular-user')).rejects.toThrow();
        });
    });
    describe('Complex Template Processing', () => {
        it('should handle complex variable dependencies and transformations', async () => {
            const template = {
                id: 'complex-template',
                version: '1.0.0',
                variables: [
                    {
                        name: 'env',
                        type: 'string',
                        required: true
                    },
                    {
                        name: 'service',
                        type: 'string',
                        required: true
                    },
                    {
                        name: 'metric_prefix',
                        type: 'string',
                        transform: '${env}.${service}'
                    },
                    {
                        name: 'metrics',
                        type: 'array',
                        itemType: 'string',
                        transform: ['${metric_prefix}.cpu', '${metric_prefix}.memory']
                    }
                ],
                panels: [
                    {
                        id: 'panel-1',
                        type: 'graph',
                        repeat: {
                            variable: 'metrics'
                        },
                        title: '${metric} Usage'
                    }
                ]
            };
            const processed = await system.processTemplate((await system.createTemplate(template, 'test-user')).id, {
                env: 'prod',
                service: 'api'
            });
            expect(processed.variables.metric_prefix).toBe('prod.api');
            expect(processed.variables.metrics).toEqual([
                'prod.api.cpu',
                'prod.api.memory'
            ]);
            expect(processed.panels).toHaveLength(2);
        });
        it('should handle template inheritance and overrides', async () => {
            // Create base template
            const baseTemplate = await system.createTemplate({
                id: 'base-template',
                version: '1.0.0',
                variables: [
                    {
                        name: 'service',
                        type: 'string',
                        required: true
                    }
                ],
                panels: [
                    {
                        id: 'base-panel',
                        type: 'graph',
                        title: 'Base ${service} Metrics'
                    }
                ]
            }, 'test-user');
            // Create derived template
            const derivedTemplate = await system.createTemplate({
                id: 'derived-template',
                version: '1.0.0',
                extends: baseTemplate.id,
                variables: [
                    {
                        name: 'region',
                        type: 'string',
                        required: true
                    }
                ],
                panels: [
                    {
                        id: 'derived-panel',
                        type: 'table',
                        title: '${service} in ${region}'
                    }
                ]
            }, 'test-user');
            const processed = await system.processTemplate(derivedTemplate.id, {
                service: 'auth',
                region: 'us-east'
            });
            expect(processed.panels).toHaveLength(2);
            expect(processed.panels[0].title).toBe('Base auth Metrics');
            expect(processed.panels[1].title).toBe('auth in us-east');
        });
    });
    describe('Error Handling and Recovery', () => {
        it('should handle and recover from processing errors', async () => {
            const template = await system.createTemplate({
                id: 'error-template',
                version: '1.0.0',
                variables: [
                    {
                        name: 'required_var',
                        type: 'string',
                        required: true
                    }
                ],
                panels: []
            }, 'test-user');
            // Attempt to process with missing required variable
            await expect(system.processTemplate(template.id, {})).rejects.toThrow();
            // Verify template is still accessible
            const retrieved = await system.getTemplate(template.id);
            expect(retrieved).toBeDefined();
            // Successfully process with required variable
            const processed = await system.processTemplate(template.id, {
                required_var: 'value'
            });
            expect(processed.variables.required_var).toBe('value');
        });
        it('should handle concurrent template modifications', async () => {
            const template = await system.createTemplate({
                id: 'concurrent-template',
                version: '1.0.0',
                variables: [],
                panels: []
            }, 'test-user');
            // Simulate concurrent modifications
            const updates = Promise.all([
                system.updateTemplate(template.id, {
                    variables: [{ name: 'var1', type: 'string' }]
                }),
                system.updateTemplate(template.id, {
                    variables: [{ name: 'var2', type: 'string' }]
                })
            ]);
            await expect(updates).resolves.toBeDefined();
            // Verify final state is consistent
            const final = await system.getTemplate(template.id);
            expect(final.version).toBe('1.2.0');
        });
    });
});
