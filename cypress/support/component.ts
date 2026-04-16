import { mount } from 'cypress/react';
import { NarrativeProvider } from '../../src/contexts/NarrativeContext';

// Augment the Cypress namespace to include type definitions for
// your custom command.
declare global {
  namespace Cypress {
    interface Chainable {
      mount: typeof mount;
      // Add other custom commands here
    }
  }
}

Cypress.Commands.add('mount', (component, options = {}) => {
  const wrapped = options.wrap === false ? component : (
    <NarrativeProvider>
      {component}
    </NarrativeProvider>
  );
  return mount(wrapped, options);
});