import { setupServer } from 'msw/node';
import { API_BASE_URL } from '../../config';
import type { Relationship } from '../../__mocks__/utils/types';
import { http } from '../setup/msw';
import {
  createJsonHeaders,
  handleRequest,
  waitForResponse,
} from '../utils/testUtils';

const server = setupServer();

describe('Relationship Analysis', () => {
  const worker = createWorker();
  const mockCharacters = ['1', '2', '3'];
  const mockRelationships: Relationship[] = [
    {
      id: '1',
      source: '1',
      target: '2',
      type: 'ALLY',
      strength: 0.8,
      interactions: ['helps', 'supports'],
    },
    {
      id: '2',
      source: '1',
      target: '3',
      type: 'ENEMY',
      strength: 0.9,
      interactions: ['fights', 'opposes'],
    },
    {
      id: '3',
      source: '2',
      target: '3',
      type: 'NEUTRAL',
      strength: 0.4,
      interactions: ['observes'],
    },
  ];

  it('should analyze relationships between characters', async () => {
    worker.use(
      http.post(
        `${API_BASE_URL}/analyze/relationships`,
        async ({ request }: { request: MockedRequest }) => {
          const { body } = await handleRequest(request);
          expect(body.characters).toEqual(mockCharacters);
          return new Response(
            JSON.stringify({ relationships: mockRelationships }),
            { headers: createJsonHeaders() }
          );
        }
      )
    );

    const response = await fetch(`${API_BASE_URL}/analyze/relationships`, {
      method: 'POST',
      headers: createJsonHeaders(),
      body: JSON.stringify({ characters: mockCharacters }),
    });

    const data = await waitForResponse(response);
    expect(data.relationships).toHaveLength(3);
    expect(data.relationships[0]).toEqual(mockRelationships[0]);
  });

  it('should filter relationships by strength threshold', async () => {
    const threshold = 0.7;
    worker.use(
      http.post(
        `${API_BASE_URL}/analyze/relationships`,
        async ({ request }: { request: MockedRequest }) => {
          const { body } = await handleRequest(request);
          expect(body.options?.strengthThreshold).toBe(threshold);
          const filteredRelationships = mockRelationships.filter(
            rel => rel.strength >= threshold
          );
          return new Response(
            JSON.stringify({ relationships: filteredRelationships }),
            { headers: createJsonHeaders() }
          );
        }
      )
    );

    const response = await fetch(`${API_BASE_URL}/analyze/relationships`, {
      method: 'POST',
      headers: createJsonHeaders(),
      body: JSON.stringify({
        characters: mockCharacters,
        options: { strengthThreshold: threshold },
      }),
    });

    const data = await waitForResponse(response);
    expect(data.relationships).toHaveLength(2);
    expect(
      data.relationships.every((rel: Relationship) => rel.strength >= threshold)
    ).toBe(true);
  });

  it('should handle empty character list', async () => {
    worker.use(
      http.post(
        `${API_BASE_URL}/analyze/relationships`,
        async ({ request }: { request: MockedRequest }) => {
          const { body } = await handleRequest(request);
          expect(body.characters).toHaveLength(0);
          return new Response(JSON.stringify({ relationships: [] }), {
            headers: createJsonHeaders(),
          });
        }
      )
    );

    const response = await fetch(`${API_BASE_URL}/analyze/relationships`, {
      method: 'POST',
      headers: createJsonHeaders(),
      body: JSON.stringify({ characters: [] }),
    });

    const data = await waitForResponse(response);
    expect(data.relationships).toHaveLength(0);
  });

  it('should handle single character', async () => {
    worker.use(
      http.post(
        `${API_BASE_URL}/analyze/relationships`,
        async ({ request }: { request: MockedRequest }) => {
          const { body } = await handleRequest(request);
          expect(body.characters).toHaveLength(1);
          return new Response(JSON.stringify({ relationships: [] }), {
            headers: createJsonHeaders(),
          });
        }
      )
    );

    const response = await fetch(`${API_BASE_URL}/analyze/relationships`, {
      method: 'POST',
      headers: createJsonHeaders(),
      body: JSON.stringify({ characters: ['1'] }),
    });

    const data = await waitForResponse(response);
    expect(data.relationships).toHaveLength(0);
  });
});
