describe('Progress Component Interaction Tests', () => {
  beforeEach(() => {
    cy.visit('/progress');
  });

  it('updates progress value when interacting with controls', () => {
    // Test linear progress
    cy.get('[data-testid="progress-linear"]')
      .should('exist')
      .and('have.attr', 'aria-valuenow', '0');

    cy.get('[data-testid="progress-control"]')
      .type('50');

    cy.get('[data-testid="progress-linear"]')
      .should('have.attr', 'aria-valuenow', '50');
  });

  it('handles keyboard navigation correctly', () => {
    // Test keyboard controls
    cy.get('[data-testid="progress-control"]')
      .focus()
      .type('{upArrow}')
      .should('have.value', '1')
      .type('{downArrow}')
      .should('have.value', '0');
  });

  it('displays correct status indicators', () => {
    // Test different status states
    cy.get('[data-testid="progress-status-selector"]')
      .select('error');

    cy.get('[data-testid="progress-linear"]')
      .should('have.class', 'status-error');

    cy.get('[data-testid="progress-status-selector"]')
      .select('success');

    cy.get('[data-testid="progress-linear"]')
      .should('have.class', 'status-success');
  });

  it('maintains ARIA attributes for accessibility', () => {
    cy.get('[data-testid="progress-linear"]')
      .should('have.attr', 'role', 'progressbar')
      .and('have.attr', 'aria-valuemin', '0')
      .and('have.attr', 'aria-valuemax', '100');

    cy.get('[data-testid="progress-control"]')
      .type('75');

    cy.get('[data-testid="progress-linear"]')
      .should('have.attr', 'aria-valuenow', '75')
      .and('have.attr', 'aria-valuetext', '75%');
  });

  it('handles animation transitions smoothly', () => {
    cy.get('[data-testid="progress-animation-selector"]')
      .select('smooth');

    cy.get('[data-testid="progress-control"]')
      .type('100');

    // Check for animation class
    cy.get('[data-testid="progress-linear"]')
      .should('have.class', 'animate-smooth');

    // Wait for animation to complete
    cy.wait(300);

    cy.get('[data-testid="progress-linear"]')
      .should('have.attr', 'aria-valuenow', '100');
  });

  it('responds to viewport changes', () => {
    // Test mobile viewport
    cy.viewport('iphone-x');
    cy.get('[data-testid="progress-container"]')
      .should('have.class', 'mobile');

    // Test tablet viewport
    cy.viewport('ipad-2');
    cy.get('[data-testid="progress-container"]')
      .should('have.class', 'tablet');

    // Test desktop viewport
    cy.viewport(1920, 1080);
    cy.get('[data-testid="progress-container"]')
      .should('have.class', 'desktop');
  });

  it('handles error scenarios gracefully', () => {
    // Test invalid input
    cy.get('[data-testid="progress-control"]')
      .type('-50');

    cy.get('[data-testid="progress-linear"]')
      .should('have.attr', 'aria-valuenow', '0');

    cy.get('[data-testid="progress-control"]')
      .type('150');

    cy.get('[data-testid="progress-linear"]')
      .should('have.attr', 'aria-valuenow', '100');
  });

  it('maintains state during page navigation', () => {
    // Set progress value
    cy.get('[data-testid="progress-control"]')
      .type('60');

    // Navigate away
    cy.visit('/other-page');

    // Navigate back
    cy.visit('/progress');

    // Verify progress value is maintained
    cy.get('[data-testid="progress-linear"]')
      .should('have.attr', 'aria-valuenow', '60');
  });
}); 