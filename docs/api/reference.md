# API Reference

## Authentication
All API endpoints require authentication using JWT tokens. Include the token in the Authorization header:
\`\`\`
Authorization: Bearer <your-token>
\`\`\`

## Endpoints

### Analysis API

#### POST /api/analyze
Performs comprehensive text analysis including Dramatica theory elements.

\`\`\`typescript
interface AnalysisRequest {
    text: string;
    options?: {
        includeDramatica?: boolean;
        includeCharacters?: boolean;
        includeRelationships?: boolean;
    };
}

interface AnalysisResponse {
    dramatica: DramaticaAnalysis;
    characters: Character[];
    relationships: Relationship[];
    metadata: AnalysisMetadata;
}
\`\`\`

### WebSocket API
WebSocket endpoint: \`ws://api.dramatica-analysis.com/analysis\`

#### Events
- \`ANALYSIS_PROGRESS\`: Progress updates
- \`ANALYSIS_COMPLETE\`: Final analysis results
- \`ERROR\`: Error notifications

## Error Handling
All endpoints follow the standard error response format:
\`\`\`typescript
interface ErrorResponse {
    error: {
        code: string;
        message: string;
        details?: Record<string, any>;
    };
}
\`\`\`

## Rate Limiting
- 100 requests per minute per IP
- 1000 requests per hour per API key 