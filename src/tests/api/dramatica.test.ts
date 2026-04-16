import { DramaticaApi } from '../../api/dramaticaApi';
import { apiClient } from '../../api/client';
import { AnalysisWebSocket } from '../../api/websocket/analysisSocket';

// Mock the cache service
jest.mock('../../cache/service', () => ({
    cacheService: {
        get: jest.fn(),
        set: jest.fn(),
    },
}));

// Mock the API client
jest.mock('../../api/client', () => ({
    apiClient: {
        post: jest.fn(),
    },
}));

describe('DramaticaApi', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    test('should analyze throughlines', async () => {
        const mockResponse = {
            overall: {
                domain: 'Universe',
                concern: 'Progress',
                issue: 'Change',
            },
            main_character: {
                domain: 'Mind',
                concern: 'Learning',
                issue: 'Knowledge',
            },
        };

        (apiClient.post as jest.Mock).mockResolvedValue(mockResponse);

        const result = await DramaticaApi.analyzeThroughlines('Sample text');
        
        expect(result.overall).toBeDefined();
        expect(result.main_character).toBeDefined();
        expect(apiClient.post).toHaveBeenCalledWith('/dramatica/throughlines', {
            text: 'Sample text',
        });
    });

    test('should validate story structure', async () => {
        const mockStructure = {
            acts: [],
            progression: { throughlineProgress: 0.5 },
            dynamics: { direction: 'start-stop' as const },
            confidence: 0.8,
        };

        const mockValidation = {
            isValid: true,
            issues: [],
        };

        (apiClient.post as jest.Mock).mockResolvedValue(mockValidation);

        const result = await DramaticaApi.validateStoryStructure(mockStructure);
        
        expect(result.isValid).toBe(true);
        expect(result.issues).toHaveLength(0);
    });
}); 