import '@testing-library/cypress/add-commands';
import 'cypress-file-upload';
import 'cypress-axe';

declare global {
    namespace Cypress {
        interface Chainable {
            /**
             * Custom command to monitor performance metrics
             */
            monitorPerformance(): Chainable<void>;
            
            /**
             * Custom command to verify analysis results
             */
            verifyAnalysis(expectedCharacters: string[]): Chainable<void>;
            
            /**
             * Custom command to check accessibility
             */
            checkAccessibility(): Chainable<void>;
        }
    }
}

Cypress.Commands.add('monitorPerformance', () => {
    cy.window().then((win) => {
        const observer = new win.PerformanceObserver((list) => {
            const entries = list.getEntries();
            entries.forEach((entry) => {
                cy.log(`Performance Entry: ${entry.name}`, {
                    duration: entry.duration,
                    startTime: entry.startTime,
                    entryType: entry.entryType
                });
            });
        });

        observer.observe({ 
            entryTypes: ['measure', 'paint', 'longtask'] 
        });
    });
});

Cypress.Commands.add('verifyAnalysis', (expectedCharacters: string[]) => {
    cy.get('[data-testid="character-list"]')
        .should('exist')
        .find('[data-testid="character-item"]')
        .should('have.length', expectedCharacters.length)
        .each(($el, index) => {
            cy.wrap($el)
                .should('contain.text', expectedCharacters[index]);
        });
});

Cypress.Commands.add('checkAccessibility', () => {
    cy.injectAxe();
    cy.checkA11y(null, {
        runOnly: {
            type: 'tag',
            values: ['wcag2a', 'wcag2aa']
        }
    });
}); 