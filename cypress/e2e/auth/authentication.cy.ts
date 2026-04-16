describe('Authentication E2E', () => {
  beforeEach(() => {
    cy.clearLocalStorage();
    cy.intercept('POST', '/api/auth/login').as('loginRequest');
    cy.intercept('POST', '/api/auth/refresh').as('refreshRequest');
  });

  it('completes login flow successfully', () => {
    // Mock successful login
    cy.intercept('POST', '/api/auth/login', {
      statusCode: 200,
      body: {
        token: 'valid-token',
        user: {
          email: 'test@example.com',
          role: 'admin',
          permissions: ['read', 'write']
        }
      }
    });

    // Visit login page
    cy.visit('/login');

    // Fill in form
    cy.get('[data-testid="email-input"]').type('test@example.com');
    cy.get('[data-testid="password-input"]').type('Password123!');
    cy.get('[data-testid="login-button"]').click();

    // Wait for API call
    cy.wait('@loginRequest');

    // Should redirect to dashboard
    cy.url().should('include', '/dashboard');

    // Verify local storage
    cy.window().its('localStorage')
      .invoke('getItem', 'auth_token')
      .should('exist');
  });

  it('handles invalid credentials', () => {
    // Mock failed login
    cy.intercept('POST', '/api/auth/login', {
      statusCode: 401,
      body: { message: 'Invalid credentials' }
    });

    cy.visit('/login');

    // Fill in form with invalid credentials
    cy.get('[data-testid="email-input"]').type('wrong@example.com');
    cy.get('[data-testid="password-input"]').type('wrong-password');
    cy.get('[data-testid="login-button"]').click();

    // Wait for API call
    cy.wait('@loginRequest');

    // Should show error message
    cy.get('[data-testid="error-message"]')
      .should('be.visible')
      .and('contain', 'Invalid credentials');

    // Should stay on login page
    cy.url().should('include', '/login');
  });

  it('protects routes and handles unauthorized access', () => {
    // Try to access protected route without auth
    cy.visit('/protected');

    // Should redirect to login
    cy.url().should('include', '/login');

    // Login with insufficient permissions
    cy.intercept('POST', '/api/auth/login', {
      statusCode: 200,
      body: {
        token: 'user-token',
        user: {
          email: 'user@example.com',
          role: 'user',
          permissions: []
        }
      }
    });

    cy.get('[data-testid="email-input"]').type('user@example.com');
    cy.get('[data-testid="password-input"]').type('Password123!');
    cy.get('[data-testid="login-button"]').click();

    // Try to access admin route
    cy.visit('/admin');

    // Should show unauthorized page
    cy.get('[data-testid="unauthorized-message"]')
      .should('be.visible');
  });

  it('handles token refresh', () => {
    // Set expired token
    cy.window().then(win => {
      win.localStorage.setItem('auth_token', 'expired-token');
    });

    // Mock refresh token
    cy.intercept('POST', '/api/auth/refresh', {
      statusCode: 200,
      body: { token: 'new-token' }
    });

    // Visit protected route
    cy.visit('/protected');

    // Should attempt refresh
    cy.wait('@refreshRequest');

    // Should get new token
    cy.window().its('localStorage')
      .invoke('getItem', 'auth_token')
      .should('eq', 'new-token');
  });

  it('handles session timeout', () => {
    // Mock failed refresh
    cy.intercept('POST', '/api/auth/refresh', {
      statusCode: 401
    });

    // Set expired token
    cy.window().then(win => {
      win.localStorage.setItem('auth_token', 'expired-token');
    });

    // Visit protected route
    cy.visit('/protected');

    // Should redirect to login
    cy.url().should('include', '/login');

    // Should show session expired message
    cy.get('[data-testid="session-expired-message"]')
      .should('be.visible');
  });
}); 