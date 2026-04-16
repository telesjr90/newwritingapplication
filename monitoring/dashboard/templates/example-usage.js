"use strict";
async function processTemplateExample() {
    const store = new TemplateStore();
    const dashboardService = new DashboardService();
    const pipeline = new TemplateProcessingPipeline(store, dashboardService);
    const template = {
        id: 'service-monitoring',
        version: '1.0.0',
        metadata: {
            name: 'Service Monitoring',
            description: 'Monitoring dashboard for services',
            category: ['monitoring'],
            author: 'DevOps Team',
            created: new Date(),
            updated: new Date(),
            tags: ['service', 'monitoring']
        },
        variables: [
            {
                name: 'serviceName',
                type: 'string',
                label: 'Service Name',
                required: true,
                validation: {
                    pattern: '^[a-z0-9-]+$'
                }
            },
            {
                name: 'metrics',
                type: 'multi-select',
                label: 'Metrics',
                required: true,
                default: ['cpu', 'memory'],
                validation: {
                    options: ['cpu', 'memory', 'requests']
                }
            }
        ],
        panels: [
            {
                id: 'metrics-panel',
                type: 'graph',
                title: '${serviceName} Metrics',
                config: {
                    metrics: '${metrics}'
                }
            }
        ]
    };
    try {
        const processed = await pipeline.process(template, {
            serviceName: 'user-service',
            metrics: ['cpu', 'memory']
        }, {
            preserveState: true
        });
        console.log('Template processed successfully:', processed);
    }
    catch (error) {
        if (error instanceof TemplateProcessingError) {
            console.error('Template processing failed:', error.errors);
        }
        else {
            console.error('Unexpected error:', error);
        }
    }
}
