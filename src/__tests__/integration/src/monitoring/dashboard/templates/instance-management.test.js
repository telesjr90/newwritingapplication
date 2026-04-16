"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const system_1 = require("../../system");
const store_1 = require("../../instances/store");
describe('Instance Management Integration', () => {
    let system;
    let instanceStore;
    beforeEach(() => {
        instanceStore = new store_1.InMemoryInstanceStore();
        system = new system_1.TemplateSystem({
            // ... other dependencies ...
            instanceStore
        });
    });
    describe('Instance Lifecycle', () => {
        it('should create and manage template instances', async () => {
            // Create template
            const template = await system.createTemplate({
                id: 'instance-test',
                version: '1.0.0',
                variables: [
                    {
                        name: 'environment',
                        type: 'string',
                        required: true
                    },
                    {
                        name: 'service',
                        type: 'string',
                        required: true
                    }
                ],
                panels: []
            }, 'test-user');
            // Create instance
            const instance = await system.createInstance(template.id, {
                environment: 'staging',
                service: 'api'
            });
            expect(instance.templateId).toBe(template.id);
            expect(instance.templateVersion).toBe('1.0.0');
            // Update instance
            const updated = await system.updateInstance(instance.id, {
                values: {
                    environment: 'production'
                }
            });
            expect(updated.values.environment).toBe('production');
            expect(updated.values.service).toBe('api');
            // List instances
            const instances = await system.listInstances({
                templateId: template.id
            });
            expect(instances).toHaveLength(1);
            expect(instances[0].id).toBe(instance.id);
        });
        it('should handle instance updates with template changes', async () => {
            // Create initial template
            const template = await system.createTemplate({
                id: 'update-test',
                version: '1.0.0',
                variables: [
                    {
                        name: 'service',
                        type: 'string',
                        required: true
                    }
                ],
                panels: []
            }, 'test-user');
            // Create instance
            const instance = await system.createInstance(template.id, {
                service: 'auth'
            });
            // Update template
            await system.updateTemplate(template.id, {
                variables: [
                    ...template.variables,
                    {
                        name: 'region',
                        type: 'string',
                        default: 'us-east'
                    }
                ]
            });
            // Update instance with new template version
            const updated = await system.updateInstance(instance.id, {
                templateVersion: '1.1.0'
            });
            expect(updated.templateVersion).toBe('1.1.0');
            expect(updated.values.region).toBe('us-east');
        });
    });
    describe('Instance Validation', () => {
        it('should validate instance values against template', async () => {
            const template = await system.createTemplate({
                id: 'validation-test',
                version: '1.0.0',
                variables: [
                    {
                        name: 'number',
                        type: 'number',
                        validation: {
                            min: 0,
                            max: 100
                        }
                    }
                ],
                panels: []
            }, 'test-user');
            // Attempt to create instance with invalid value
            await expect(system.createInstance(template.id, {
                number: 150
            })).rejects.toThrow();
            // Create instance with valid value
            const instance = await system.createInstance(template.id, {
                number: 50
            });
            expect(instance.values.number).toBe(50);
        });
    });
    describe('Instance Synchronization', () => {
        it('should handle instance synchronization with external systems', async () => {
            const template = await system.createTemplate({
                id: 'sync-test',
                version: '1.0.0',
                variables: [
                    {
                        name: 'endpoint',
                        type: 'string',
                        required: true
                    }
                ],
                sync: {
                    enabled: true,
                    interval: 300
                },
                panels: []
            }, 'test-user');
            const instance = await system.createInstance(template.id, {
                endpoint: 'https://api.example.com'
            });
            // Simulate sync
            await system.syncInstance(instance.id);
            const synced = await system.getInstance(instance.id);
            expect(synced.status.lastSync).toBeDefined();
        });
    });
});
