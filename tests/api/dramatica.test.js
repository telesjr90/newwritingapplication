"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { DramaticaAPI } from '../../api/dramatica';
import { cacheService } from '../../cache/service';
import { apiClient } from '../../api/client';

vi.mock('../../cache/service', () => ({
    cacheService: {
        get: vi.fn(),
        set: vi.fn()
    }
}));

vi.mock('../../api/client', () => ({
    apiClient: {
        post: vi.fn()
    }
}));

describe('Dramatica API', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('analyzeStory', () => {
        const mockStory = {
            title: 'Test Story',
            content: 'Once upon a time...',
            genre: 'fantasy'
        };

        it('returns cached analysis if available', async () => {
            const mockAnalysis = {
                throughlines: [],
                characters: [],
                themes: []
            };

            cacheService.get.mockResolvedValueOnce(mockAnalysis);

            const api = new DramaticaAPI();
            const result = await api.analyzeStory(mockStory);

            expect(result).toEqual(mockAnalysis);
            expect(cacheService.get).toHaveBeenCalledWith(expect.any(String));
            expect(apiClient.post).not.toHaveBeenCalled();
        });

        it('performs analysis when cache is empty', async () => {
            const mockAnalysis = {
                throughlines: [
                    { type: 'main', description: 'Hero\'s journey' }
                ],
                characters: [
                    { name: 'Hero', archetype: 'protagonist' }
                ],
                themes: ['redemption', 'sacrifice']
            };

            cacheService.get.mockResolvedValueOnce(null);
            apiClient.post.mockResolvedValueOnce({ data: mockAnalysis });

            const api = new DramaticaAPI();
            const result = await api.analyzeStory(mockStory);

            expect(result).toEqual(mockAnalysis);
            expect(cacheService.get).toHaveBeenCalledWith(expect.any(String));
            expect(apiClient.post).toHaveBeenCalledWith('/analyze', mockStory);
            expect(cacheService.set).toHaveBeenCalledWith(expect.any(String), mockAnalysis);
        });

        it('handles analysis errors', async () => {
            const mockError = new Error('Analysis failed');
            cacheService.get.mockResolvedValueOnce(null);
            apiClient.post.mockRejectedValueOnce(mockError);

            const api = new DramaticaAPI();
            await expect(api.analyzeStory(mockStory)).rejects.toThrow('Analysis failed');
        });
    });

    describe('getCharacterArcs', () => {
        const mockCharacter = {
            name: 'Hero',
            traits: ['brave', 'determined']
        };

        it('returns cached character arcs if available', async () => {
            const mockArcs = [
                { type: 'growth', description: 'Becomes more confident' },
                { type: 'fall', description: 'Loses trust in allies' }
            ];

            cacheService.get.mockResolvedValueOnce(mockArcs);

            const api = new DramaticaAPI();
            const result = await api.getCharacterArcs(mockCharacter);

            expect(result).toEqual(mockArcs);
            expect(cacheService.get).toHaveBeenCalledWith(expect.any(String));
            expect(apiClient.post).not.toHaveBeenCalled();
        });

        it('analyzes character arcs when cache is empty', async () => {
            const mockArcs = [
                { type: 'transformation', description: 'Complete character change' }
            ];

            cacheService.get.mockResolvedValueOnce(null);
            apiClient.post.mockResolvedValueOnce({ data: mockArcs });

            const api = new DramaticaAPI();
            const result = await api.getCharacterArcs(mockCharacter);

            expect(result).toEqual(mockArcs);
            expect(cacheService.get).toHaveBeenCalledWith(expect.any(String));
            expect(apiClient.post).toHaveBeenCalledWith('/character-arcs', mockCharacter);
            expect(cacheService.set).toHaveBeenCalledWith(expect.any(String), mockArcs);
        });

        it('handles character analysis errors', async () => {
            const mockError = new Error('Character analysis failed');
            cacheService.get.mockResolvedValueOnce(null);
            apiClient.post.mockRejectedValueOnce(mockError);

            const api = new DramaticaAPI();
            await expect(api.getCharacterArcs(mockCharacter)).rejects.toThrow('Character analysis failed');
        });
    });
});
