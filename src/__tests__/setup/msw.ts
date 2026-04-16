import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';

export { http, HttpResponse };
/**
 * Re-export setupServer for direct usage
 */
export { setupServer };

/**
 * Creates a new MSW worker for testing
 */
export const createWorker = () => setupServer();
