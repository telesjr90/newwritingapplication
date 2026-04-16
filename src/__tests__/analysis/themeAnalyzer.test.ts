import { setupServer } from 'msw/node';
import { API_BASE_URL } from '../../config';
import type { Theme, ThemeConnection } from '../../__mocks__/utils/types';
import { http } from '../setup/msw';
import {
  createJsonHeaders,
  handleRequest,
  waitForResponse,
} from '../utils/testUtils';

const server = setupServer();

describe('Theme Analysis', () => {
  const worker = createWorker();
  const mockText =
    'The story explores love, sacrifice, and redemption through various character interactions.';
  const mockThemes: Theme[] = [
    {
      id: '1',
      name: 'Love',
      strength: 0.9,
      description: 'The power of love and its influence on characters',
      examples: ['Character relationships', 'Emotional moments'],
    },
    {
      id: '2',
      name: 'Sacrifice',
      strength: 0.85,
      description: 'Personal sacrifices made for others',
      examples: ['Giving up power', 'Risking safety'],
    },
    {
      id: '3',
      name: 'Redemption',
      strength: 0.8,
      description: 'The journey of redemption and forgiveness',
      examples: ['Character growth', 'Making amends'],
    },
  ];

  const mockConnections: ThemeConnection[] = [
    {
      id: '1',
      source: '1',
      target: '2',
      type: 'REINFORCING',
      strength: 0.85,
      description: 'Love leads to sacrifice',
    },
    {
      id: '2',
      source: '2',
      target: '3',
      type: 'CAUSAL',
      strength: 0.8,
      description: 'Sacrifice enables redemption',
    },
  ];

  it('should detect themes from text', async () => {
    worker.use(
      http.post(
        `${API_BASE_URL}/analyze/themes`,
        async ({ request }: { request: MockedRequest }) => {
          const { body } = await handleRequest(request);
          expect(body.text).toBe(mockText);
          return new Response(JSON.stringify({ themes: mockThemes }), {
            headers: createJsonHeaders(),
          });
        }
      )
    );

    const response = await fetch(`${API_BASE_URL}/analyze/themes`, {
      method: 'POST',
      headers: createJsonHeaders(),
      body: JSON.stringify({ text: mockText }),
    });

    const data = await waitForResponse(response);
    expect(data.themes).toHaveLength(3);
    expect(data.themes[0]).toEqual(mockThemes[0]);
  });

  it('should sort themes by strength', async () => {
    worker.use(
      http.post(
        `${API_BASE_URL}/analyze/themes`,
        async ({ request }: { request: MockedRequest }) => {
          const { body } = await handleRequest(request);
          expect(body.options?.sortByStrength).toBe(true);
          const sortedThemes = [...mockThemes].sort(
            (a, b) => b.strength - a.strength
          );
          return new Response(JSON.stringify({ themes: sortedThemes }), {
            headers: createJsonHeaders(),
          });
        }
      )
    );

    const response = await fetch(`${API_BASE_URL}/analyze/themes`, {
      method: 'POST',
      headers: createJsonHeaders(),
      body: JSON.stringify({
        text: mockText,
        options: { sortByStrength: true },
      }),
    });

    const data = await waitForResponse(response);
    expect(data.themes).toHaveLength(3);
    for (let i = 1; i < data.themes.length; i++) {
      expect(data.themes[i - 1].strength).toBeGreaterThanOrEqual(
        data.themes[i].strength
      );
    }
  });

  it('should detect theme connections', async () => {
    worker.use(
      http.post(
        `${API_BASE_URL}/analyze/themes/connections`,
        async ({ request }: { request: MockedRequest }) => {
          const { body } = await handleRequest(request);
          expect(body.themes).toEqual(mockThemes.map(t => t.id));
          return new Response(
            JSON.stringify({ connections: mockConnections }),
            { headers: createJsonHeaders() }
          );
        }
      )
    );

    const response = await fetch(`${API_BASE_URL}/analyze/themes/connections`, {
      method: 'POST',
      headers: createJsonHeaders(),
      body: JSON.stringify({
        themes: mockThemes.map(t => t.id),
      }),
    });

    const data = await waitForResponse(response);
    expect(data.connections).toHaveLength(2);
    expect(data.connections[0]).toEqual(mockConnections[0]);
  });

  it('should identify different connection types', async () => {
    worker.use(
      http.post(
        `${API_BASE_URL}/analyze/themes/connections`,
        async ({ request }: { request: MockedRequest }) => {
          const { body } = await handleRequest(request);
          expect(body.options?.includeTypes).toBe(true);
          return new Response(
            JSON.stringify({ connections: mockConnections }),
            { headers: createJsonHeaders() }
          );
        }
      )
    );

    const response = await fetch(`${API_BASE_URL}/analyze/themes/connections`, {
      method: 'POST',
      headers: createJsonHeaders(),
      body: JSON.stringify({
        themes: mockThemes.map(t => t.id),
        options: { includeTypes: true },
      }),
    });

    const data = await waitForResponse(response);
    expect(data.connections[0].type).toBe('REINFORCING');
    expect(data.connections[1].type).toBe('CAUSAL');
  });

  it('should sort connections by strength', async () => {
    worker.use(
      http.post(
        `${API_BASE_URL}/analyze/themes/connections`,
        async ({ request }: { request: MockedRequest }) => {
          const { body } = await handleRequest(request);
          expect(body.options?.sortByStrength).toBe(true);
          const sortedConnections = [...mockConnections].sort(
            (a, b) => b.strength - a.strength
          );
          return new Response(
            JSON.stringify({ connections: sortedConnections }),
            { headers: createJsonHeaders() }
          );
        }
      )
    );

    const response = await fetch(`${API_BASE_URL}/analyze/themes/connections`, {
      method: 'POST',
      headers: createJsonHeaders(),
      body: JSON.stringify({
        themes: mockThemes.map(t => t.id),
        options: { sortByStrength: true },
      }),
    });

    const data = await waitForResponse(response);
    for (let i = 1; i < data.connections.length; i++) {
      expect(data.connections[i - 1].strength).toBeGreaterThanOrEqual(
        data.connections[i].strength
      );
    }
  });
});
