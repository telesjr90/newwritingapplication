describe('Cognitive Analysis', () => {
  beforeEach(() => {
    cy.intercept('POST', '/api/analysis/cognitive', {
      fixture: 'cognitiveAnalysis.json'
    }).as('getCognitiveAnalysis');

    cy.visit('/analysis/cognitive');
  });

  it('performs cognitive analysis workflow', () => {
    // Wait for initial load
    cy.wait('@getCognitiveAnalysis');

    // Verify visualizations are present
    cy.get('[data-testid="pattern-chart"]').should('be.visible');
    cy.get('[data-testid="bias-gauge"]').should('be.visible');
    cy.get('[data-testid="heuristics-chart"]').should('be.visible');

    // Test pattern selection
    cy.contains('Pattern 1').click();
    cy.get('[data-testid="pattern-details"]').should('contain', 'Strength: 0.8');

    // Test bias interaction
    cy.get('[data-testid="bias-gauge"]').click();
    cy.get('[data-testid="bias-details"]').should('be.visible');

    // Test export functionality
    cy.get('[data-testid="export-button"]').click();
    cy.get('[data-testid="export-pdf"]').click();
    cy.readFile('cypress/downloads/cognitive-analysis.pdf').should('exist');
  });

  it('handles errors gracefully', () => {
    cy.intercept('POST', '/api/analysis/cognitive', {
      statusCode: 500,
      body: { error: 'Analysis failed' }
    }).as('getError');

    cy.visit('/analysis/cognitive');
    cy.wait('@getError');

    cy.contains('Error').should('be.visible');
    cy.get('[data-testid="retry-button"]').should('be.visible');
  });
}); 