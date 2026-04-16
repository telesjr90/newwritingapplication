"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const test_environment_1 = require("./test-environment");
describe('Template System E2E', () => {
    let env;
    let system;
    beforeAll(async () => {
        env = await test_environment_1.TestEnvironment.create();
        system = await env.createTemplateSystem();
    });
    afterAll(async () => {
        await env.cleanup();
    });
    describe('Complete Template Lifecycle', () => {
        it('should handle full template lifecycle with instances', async () => {
            // 1. Create Template
            const template = {
                id: 'e2e-test-template',
                version: '1.0.0',
                name: 'E2E Test Template',
                description: 'Template for E2E testing',
                variables: [
                    {
                        name: 'service',
                        type: 'string',
                        required: true,
                        validation: {
                            pattern: '^[a-z][a-z0-9-]*$'
                        }
                    },
                    {
                        name: 'environment',
                        type: 'string',
                        default: 'development',
                        options: ['development', 'staging', 'production']
                    },
                    {
                        name: 'metrics',
                        type: 'array',
                        itemType: 'string',
                        default: ['cpu', 'memory']
                    }
                ],
                panels: [
                    {
                        id: 'overview',
                        type: 'row',
                        title: '${service} Overview - ${environment}'
                    },
                    {
                        id: 'metrics',
                        type: 'graph',
                        title: '${metric} Usage',
                        repeat: {
                            variable: 'metrics'
                        },
                        config: {
                            datasource: 'prometheus',
                            query: 'rate(${service}_${metric}[5m])'
                        }
                    }
                ]
            };
            const createdTemplate = await system.createTemplate(template, 'test-admin');
            expect(createdTemplate.id).toBe(template.id);
            // 2. Set up Access Control
            await system.grantAccess(template.id, {
                subjectType: 'role',
                subjectId: 'monitoring-team',
                permissions: [
                    { action: 'view' },
                    { action: 'create_instance' }
                ]
            }, 'test-admin');
            // 3. Create Multiple Instances
            const instances = await Promise.all([
                system.createInstance(template.id, {
                    service: 'auth-service',
                    environment: 'staging'
                }, {
                    name: 'Auth Service Monitoring',
                    description: 'Monitoring dashboard for Auth Service'
                }),
                system.createInstance(template.id, {
                    service: 'payment-service',
                    environment: 'production'
                }, {
                    name: 'Payment Service Monitoring',
                    description: 'Monitoring dashboard for Payment Service'
                })
            ]);
            expect(instances).toHaveLength(2);
            // 4. Verify Instance Processing
            for (const instance of instances) {
                const processed = await system.getInstance(instance.id);
                expect(processed.processed.panels).toHaveLength(3); // 1 row + 2 metric panels
                expect(processed.status.state).toBe('active');
            }
            // 5. Update Template
            const updatedTemplate = await system.updateTemplate(template.id, {
                panels: [
                    ...template.panels,
                    {
                        id: 'alerts',
                        type: 'alert-list',
                        title: '${service} Alerts',
                        config: {
                            datasource: 'alertmanager'
                        }
                    }
                ]
            });
            expect(updatedTemplate.version).toBe('1.1.0');
            // 6. Test Instance Migration
            for (const instance of instances) {
                const migrated = await system.upgradeInstance(instance.id, '1.1.0');
                expect(migrated.templateVersion).toBe('1.1.0');
                expect(migrated.processed.panels).toHaveLength(4); // Added alert panel
            }
            // 7. Test Export
            const exported = await system.exportTemplate(template.id, {
                format: 'json',
                includeMetadata: true
            });
            expect(exported).toBeDefined();
            expect(JSON.parse(exported.toString())).toMatchObject({
                id: template.id,
                version: '1.1.0'
            });
            // 8. Test Sharing
            const shared = await system.shareTemplate(template.id, {
                type: 'link',
                permissions: {
                    view: true,
                    edit: false
                },
                expiration: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours
            });
            expect(shared.accessToken).toBeDefined();
            // 9. Verify Shared Access
            const sharedTemplate = await system.getSharedTemplate(shared.id, shared.accessToken);
            expect(sharedTemplate).toBeDefined();
            // 10. Test Instance Updates
            const instance = instances[0];
            const updatedInstance = await system.updateInstance(instance.id, {
                values: {
                    environment: 'production'
                }
            });
            expect(updatedInstance.values.environment).toBe('production');
            // 11. Test Version History
            const versions = await system.listTemplateVersions(template.id);
            expect(versions).toHaveLength(2); // 1.0.0 and 1.1.0
            // 12. Test Instance Cleanup
            for (const instance of instances) {
                await system.deleteInstance(instance.id);
                await expect(system.getInstance(instance.id)).rejects.toThrow();
            }
            // 13. Template Cleanup
            await system.deleteTemplate(template.id);
            await expect(system.getTemplate(template.id)).rejects.toThrow();
        });
    });
});
