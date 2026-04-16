describe('Accessibility Tests', () => {
    beforeEach(() => {
        cy.visit('/');
        cy.injectAxe();
    });

    it('should meet WCAG 2.1 standards', () => {
        // Check main page
        cy.checkA11y();

        // Upload file and check analysis view
        cy.fixture('sample-text.txt').then(fileContent => {
            cy.get('[data-testid="file-upload"]')
                .attachFile({
                    fileContent: fileContent,
                    fileName: 'sample-text.txt',
                    mimeType: 'text/plain'
                });

            cy.get('[data-testid="analysis-results"]')
                .should('be.visible')
                .then(() => {
                    cy.checkA11y();
                });
        });

        // Check confirmation dialog
        cy.get('[data-testid="confirm-all"]')
            .click()
            .then(() => {
                cy.checkA11y('[data-testid="confirmation-dialog"]');
            });
    });

    it('should support keyboard navigation', () => {
        // Test file upload via keyboard
        cy.get('[data-testid="file-upload"]')
            .focus()
            .type('{enter}');

        // Navigate through results
        cy.get('[data-testid="character-list"]')
            .find('[role="button"]')
            .first()
            .focus()
            .type('{enter}')
            .should('have.attr', 'aria-expanded', 'true');

        // Test confirmation dialog
        cy.get('[data-testid="confirm-all"]')
            .focus()
            .type('{enter}');
        
        cy.get('[data-testid="confirmation-dialog"]')
            .should('be.visible')
            .and('have.attr', 'role', 'dialog');
    });

    it('should handle screen readers correctly', () => {
        // Check ARIA labels
        cy.get('[data-testid="file-upload"]')
            .should('have.attr', 'aria-label');

        // Check progress announcements
        cy.get('[data-testid="analysis-progress"]')
            .should('have.attr', 'aria-live', 'polite');

        // Verify error announcements
        cy.get('[data-testid="error-message"]')
            .should('have.attr', 'role', 'alert');
    });
}); 