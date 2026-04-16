import { http } from 'msw'
import { createWorker } from '../setup/msw'
import { createJsonHeaders, waitForResponse, handleRequest } from '../utils/testUtils'
import { API_BASE_URL } from '@/config'
import type { Character, CharacterAnalysisRequest } from '@/mocks/types'
import type { MockedRequest } from 'msw/browser'

describe('Character Detection', () => {
  const worker = createWorker()
  const mockText = 'John helps Mary while fighting against the villain Bob.'
  const mockCharacters: Character[] = [
    {
      id: '1',
      name: 'John',
      type: 'PROTAGONIST',
      traits: ['helpful', 'brave'],
      relationships: ['2', '3'],
      confidence: 0.95
    },
    {
      id: '2',
      name: 'Mary',
      type: 'SUPPORTING',
      traits: ['grateful'],
      relationships: ['1'],
      confidence: 0.85
    },
    {
      id: '3',
      name: 'Bob',
      type: 'ANTAGONIST',
      traits: ['villainous'],
      relationships: ['1'],
      confidence: 0.90
    }
  ]

  it('should detect characters from text', async () => {
    worker.use(
      http.post(`${API_BASE_URL}/analyze/characters`, async ({ request }: { request: MockedRequest }) => {
        const { body } = await handleRequest(request)
        expect(body.text).toBe(mockText)
        return new Response(
          JSON.stringify({ characters: mockCharacters }),
          { headers: createJsonHeaders() }
        )
      })
    )

    const response = await fetch(`${API_BASE_URL}/analyze/characters`, {
      method: 'POST',
      headers: createJsonHeaders(),
      body: JSON.stringify({ text: mockText })
    })

    const data = await waitForResponse(response)
    expect(data.characters).toHaveLength(3)
    expect(data.characters[0]).toEqual(mockCharacters[0])
  })

  it('should respect confidence threshold', async () => {
    const threshold = 0.9
    worker.use(
      http.post(`${API_BASE_URL}/analyze/characters`, async ({ request }: { request: MockedRequest }) => {
        const { body } = await handleRequest(request)
        expect(body.options?.confidenceThreshold).toBe(threshold)
        const filteredCharacters = mockCharacters.filter(
          char => char.confidence >= threshold
        )
        return new Response(
          JSON.stringify({ characters: filteredCharacters }),
          { headers: createJsonHeaders() }
        )
      })
    )

    const response = await fetch(`${API_BASE_URL}/analyze/characters`, {
      method: 'POST',
      headers: createJsonHeaders(),
      body: JSON.stringify({
        text: mockText,
        options: { confidenceThreshold: threshold }
      })
    })

    const data = await waitForResponse(response)
    expect(data.characters).toHaveLength(2)
    expect(data.characters.every((char: Character) => char.confidence >= threshold)).toBe(true)
  })

  it('should limit number of characters returned', async () => {
    const maxCharacters = 2
    worker.use(
      http.post(`${API_BASE_URL}/analyze/characters`, async ({ request }: { request: MockedRequest }) => {
        const { body } = await handleRequest(request)
        expect(body.options?.maxCharacters).toBe(maxCharacters)
        return new Response(
          JSON.stringify({ characters: mockCharacters.slice(0, maxCharacters) }),
          { headers: createJsonHeaders() }
        )
      })
    )

    const response = await fetch(`${API_BASE_URL}/analyze/characters`, {
      method: 'POST',
      headers: createJsonHeaders(),
      body: JSON.stringify({
        text: mockText,
        options: { maxCharacters }
      })
    })

    const data = await waitForResponse(response)
    expect(data.characters).toHaveLength(maxCharacters)
  })

  it('should handle empty text', async () => {
    worker.use(
      http.post(`${API_BASE_URL}/analyze/characters`, async ({ request }: { request: MockedRequest }) => {
        const { body } = await handleRequest(request)
        expect(body.text).toBe('')
        return new Response(
          JSON.stringify({ characters: [] }),
          { headers: createJsonHeaders() }
        )
      })
    )

    const response = await fetch(`${API_BASE_URL}/analyze/characters`, {
      method: 'POST',
      headers: createJsonHeaders(),
      body: JSON.stringify({ text: '' })
    })

    const data = await waitForResponse(response)
    expect(data.characters).toHaveLength(0)
  })
}) 