import { mount } from 'cypress/react';
import { NarrativeProvider } from '../../src/contexts/NarrativeContext';

// Add custom command types
declare global {
    namespace Cypress {
        interface Chainable {
            mount: typeof mount;
            getByTestId(testId: string): Chainable<JQuery<HTMLElement>>;
            login(email: string, password: string): Chainable<void>;
            mockApi(route: string, response: any): Chainable<null>;
        }
    }
}

// Custom commands
Cypress.Commands.add('getByTestId', (testId: string) => {
    return cy.get(`[data-testid="${testId}"]`);
});

Cypress.Commands.add('login', (email: string, password: string) => {
    cy.visit('/login');
    cy.getByTestId('email-input').type(email);
    cy.getByTestId('password-input').type(password);
    cy.getByTestId('login-button').click();
});

Cypress.Commands.add('mockApi', (route: string, response: any) => {
    return cy.intercept(route, {
        statusCode: 200,
        body: response,
        delay: 100
    });
});

// Mount command with providers
Cypress.Commands.add('mount', (component, options = {}) => {
    const wrapped = options.wrap === false ? component : (
        <NarrativeProvider>
            {component}
        </NarrativeProvider>
    );
    return mount(wrapped, options);
});

// Global before each
beforeEach(() => {
    cy.window().then((win) => {
        win.sessionStorage.clear();
        win.localStorage.clear();
    });
}); 