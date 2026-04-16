describe('Narrative Flow', () => {
    beforeEach(() => {
        cy.visit('/');
        cy.intercept('GET', '/api/characters', { fixture: 'characters.json' }).as('getCharacters');
        cy.intercept('GET', '/api/plot-points', { fixture: 'plotPoints.json' }).as('getPlotPoints');
    });

    it('should load and display characters', () => {
        cy.wait('@getCharacters');
        cy.get('[data-testid="character-list"]').should('be.visible');
        cy.get('[data-testid="character-card"]').should('have.length.at.least', 1);
    });

    it('should allow adding a new character', () => {
        cy.intercept('POST', '/api/characters', {
            statusCode: 201,
            body: {
                id: 'new-char-1',
                name: 'New Character',
                type: 'major',
                description: 'Test character'
            }
        }).as('addCharacter');

        cy.get('[data-testid="add-character-button"]').click();
        cy.get('[data-testid="character-name-input"]').type('New Character');
        cy.get('[data-testid="character-type-select"]').select('major');
        cy.get('[data-testid="character-description-input"]').type('Test character');
        cy.get('[data-testid="save-character-button"]').click();

        cy.wait('@addCharacter');
        cy.get('[data-testid="character-card"]').should('contain', 'New Character');
    });

    it('should handle plot point creation', () => {
        cy.intercept('POST', '/api/plot-points', {
            statusCode: 201,
            body: {
                id: 'plot-1',
                title: 'New Plot Point',
                description: 'Test plot point',
                sequence: 1
            }
        }).as('addPlotPoint');

        cy.get('[data-testid="add-plot-point-button"]').click();
        cy.get('[data-testid="plot-title-input"]').type('New Plot Point');
        cy.get('[data-testid="plot-description-input"]').type('Test plot point');
        cy.get('[data-testid="save-plot-point-button"]').click();

        cy.wait('@addPlotPoint');
        cy.get('[data-testid="plot-point-card"]').should('contain', 'New Plot Point');
    });

    it('should handle errors gracefully', () => {
        cy.intercept('GET', '/api/characters', {
            statusCode: 500,
            body: { error: 'Server error' }
        }).as('getCharactersError');

        cy.visit('/');
        cy.wait('@getCharactersError');
        cy.get('[data-testid="error-message"]').should('be.visible');
        cy.get('[data-testid="error-message"]').should('contain', 'Error loading characters');
    });
}); 