export const waitForAnalysis = () => {
    return cy.get('[data-testid="analysis-progress"]', { timeout: 30000 })
        .should('have.attr', 'data-status', 'complete');
};

export const checkMemoryUsage = () => {
    return cy.window().its('performance.memory').then(memory => {
        const usage = {
            used: Math.round(memory.usedJSHeapSize / 1024 / 1024),
            total: Math.round(memory.jsHeapSizeLimit / 1024 / 1024)
        };
        
        cy.task('log', `Memory Usage: ${usage.used}MB / ${usage.total}MB`);
        
        return usage.used < usage.total * 0.8;
    });
};

export const getPerformanceMetrics = () => {
    return cy.window().then((win) => {
        const timing = win.performance.timing;
        return {
            loadTime: timing.loadEventEnd - timing.navigationStart,
            domReady: timing.domComplete - timing.domLoading,
            firstPaint: win.performance
                .getEntriesByType('paint')
                .find(entry => entry.name === 'first-paint')?.startTime
        };
    });
};

export const simulateSlowNetwork = () => {
    return cy.intercept('**/*', (req) => {
        req.on('response', (res) => {
            // Add 1s delay to all responses
            res.setDelay(1000);
        });
    });
};

export const mockWorkerResponses = () => {
    return cy.intercept('worker.js', (req) => {
        req.reply({
            body: `
                self.onmessage = function(e) {
                    // Mock worker processing
                    setTimeout(() => {
                        self.postMessage({
                            type: 'CHUNK_COMPLETE',
                            payload: {
                                characters: [],
                                traits: [],
                                relationships: []
                            },
                            chunkId: e.data.chunkId
                        });
                    }, 500);
                }
            `
        });
    });
}; 