describe('Performance Tests', () => {
    beforeEach(() => {
        cy.visit('/', {
            onBeforeLoad(win) {
                // Add performance monitoring
                cy.spy(win.console, 'log').as('consoleLog');
            }
        });
    });

    it('should meet performance benchmarks', () => {
        // Measure initial load time
        cy.window().then((win) => {
            const timing = win.performance.timing;
            const loadTime = timing.loadEventEnd - timing.navigationStart;
            expect(loadTime).to.be.lessThan(3000); // 3s threshold
        });

        // Test file processing speed
        cy.fixture('benchmark-text.txt').then(fileContent => {
            const startTime = performance.now();
            
            cy.get('[data-testid="file-upload"]')
                .attachFile({
                    fileContent: fileContent,
                    fileName: 'benchmark-text.txt',
                    mimeType: 'text/plain'
                });

            cy.get('[data-testid="analysis-progress"]', { timeout: 10000 })
                .should('have.attr', 'data-status', 'complete')
                .then(() => {
                    const processingTime = performance.now() - startTime;
                    expect(processingTime).to.be.lessThan(5000); // 5s threshold
                });
        });

        // Check memory usage
        cy.window().its('performance.memory').then(memory => {
            const heapUsage = memory.usedJSHeapSize / memory.jsHeapSizeLimit;
            expect(heapUsage).to.be.lessThan(0.8); // 80% threshold
        });
    });

    it('should handle concurrent operations', () => {
        // Prepare multiple files
        const files = ['text1.txt', 'text2.txt', 'text3.txt'];
        
        // Upload files in quick succession
        files.forEach(file => {
            cy.fixture(file).then(fileContent => {
                cy.get('[data-testid="file-upload"]')
                    .attachFile({
                        fileContent: fileContent,
                        fileName: file,
                        mimeType: 'text/plain'
                    });
            });
        });

        // Verify all processes complete
        cy.get('[data-testid="analysis-item"]')
            .should('have.length', files.length)
            .each($item => {
                cy.wrap($item)
                    .should('have.attr', 'data-status', 'complete');
            });
    });
}); 