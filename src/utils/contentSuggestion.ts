import { APIError } from '@/utils/errors';
import { makeAPICall } from '@/utils/api';

interface Edge {
    start: string;
    end: string;
    type: string;
}

interface Node {
    id: string;
    type: string;
    content: string;
}

export interface ContentSuggestion {
    nodes: Node[];
    edges: Edge[];
}

export async function getContentSuggestions(prompt: string): Promise<ContentSuggestion> {
    try {
        const response = await makeAPICall({
            method: 'POST',
            url: '/api/suggestions',
            data: { prompt }
        });

        const suggestions = response.data;
        
        // Validate and clean edges
        const validEdges = (suggestions.edges || [])
            .filter((edge: Edge) => edge.start && edge.end)
            .map((edge: Edge) => ({
                start: edge.start,
                end: edge.end,
                type: edge.type
            }));

        return {
            nodes: suggestions.nodes || [],
            edges: validEdges
        };
    } catch (error) {
        throw new APIError('Failed to get content suggestions', error);
    }
} 