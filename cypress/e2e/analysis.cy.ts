describe('Text Analysis E2E', () => {
    beforeEach(() => {
        cy.visit('/');
        // Ensure the app is loaded
        cy.get('[data-testid="file-upload"]').should('be.visible');
    });

    it('should complete full analysis workflow', () => {
        // Upload file
        cy.fixture('sample-text.txt').then(fileContent => {
            cy.get('[data-testid="file-upload"]')
                .attachFile({
                    fileContent: fileContent,
                    fileName: 'sample-text.txt',
                    mimeType: 'text/plain'
                });
        });

        // Wait for analysis to complete
        cy.get('[data-testid="analysis-progress"]', { timeout: 10000 })
            .should('have.attr', 'data-status', 'complete');

        // Check character detection
        cy.get('[data-testid="character-list"]')
            .should('exist')
            .find('[data-testid="character-item"]')
            .should('have.length.at.least', 1);

        // Confirm results
        cy.get('[data-testid="confirm-all"]').click();

        // Verify final state
        cy.get('[data-testid="analysis-results"]')
            .should('be.visible')
            .and('contain', 'Analysis Complete');
    });

    it('should handle large text files', () => {
        // Upload large file
        cy.fixture('large-text.txt').then(fileContent => {
            cy.get('[data-testid="file-upload"]')
                .attachFile({
                    fileContent: fileContent,
                    fileName: 'large-text.txt',
                    mimeType: 'text/plain'
                });
        });

        // Monitor progress
        cy.get('[data-testid="analysis-progress"]')
            .should('be.visible')
            .and('have.attr', 'data-status', 'processing');

        // Check for worker utilization
        cy.window().its('performance.memory').then(memory => {
            expect(memory.usedJSHeapSize).to.be.lessThan(memory.jsHeapSizeLimit);
        });

        // Verify completion
        cy.get('[data-testid="analysis-progress"]', { timeout: 30000 })
            .should('have.attr', 'data-status', 'complete');
    });

    it('should handle errors gracefully', () => {
        // Try to upload invalid file
        cy.get('[data-testid="file-upload"]')
            .attachFile({
                fileContent: '',
                fileName: 'empty.txt',
                mimeType: 'text/plain'
            });

        // Check error message
        cy.get('[data-testid="error-message"]')
            .should('be.visible')
            .and('contain', 'Invalid input');

        // Verify recovery
        cy.get('[data-testid="file-upload"]')
            .should('be.enabled');
    });
}); 