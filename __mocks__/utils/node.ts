import { setupServer } from 'msw/node';
import { handlers } from './handlers';

// Create the test server instance
export const server = setupServer(...handlers); 