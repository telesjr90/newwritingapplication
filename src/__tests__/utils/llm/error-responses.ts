import { createJsonHeaders } from '../core/core';

export const mockAuthError = () => {
  return new Response(JSON.stringify({ error: 'Unauthorized' }), {
    status: 401,
    headers: createJsonHeaders(),
  });
};

export const mockForbiddenError = () => {
  return new Response(JSON.stringify({ error: 'Forbidden' }), {
    status: 403,
    headers: createJsonHeaders(),
  });
};

export const mockNotFoundError = () => {
  return new Response(JSON.stringify({ error: 'Not found' }), {
    status: 404,
    headers: createJsonHeaders(),
  });
};

export const mockServerError = () => {
  return new Response(JSON.stringify({ error: 'Internal server error' }), {
    status: 500,
    headers: createJsonHeaders(),
  });
};

export const mockServiceUnavailableError = () => {
  return new Response(JSON.stringify({ error: 'Service unavailable' }), {
    status: 503,
    headers: createJsonHeaders(),
  });
};

export const mockTimeoutResponse = () => {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve(
        new Response(JSON.stringify({ error: 'Request timed out' }), {
          status: 408,
          headers: createJsonHeaders(),
        })
      );
    }, 5000);
  });
};

export const mockNetworkError = () => {
  throw new Error('Network error');
};

export const mockValidationError = (errors: Record<string, string[]>) => {
  return new Response(JSON.stringify({ errors }), {
    status: 422,
    headers: createJsonHeaders(),
  });
};
