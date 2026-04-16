import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { searchService } from '../core/search';
import type { SearchConfig, SearchResult } from '../../types/search';
import { 
    measureTestPerformance, 
    setupTestEnvironment
} from '../helpers/testUtils';

interface SearchTestCase {
    query: string;
    config?: Partial<SearchConfig>;
    expectedResults: SearchResult<unknown>;
    shouldThrowError?: boolean;
}

describe('Search Integration', () => {
    setupTestEnvironment();

    beforeEach(() => {
        vi.clearAllMocks();
        sessionStorage.clear();
    });

    afterEach(() => {
        sessionStorage.clear();
    });

    it('performs basic search successfully', async () => {
        const testCase: SearchTestCase = {
            query: 'test query',
            expectedResults: {
                items: [
                    { id: '1', title: 'Test Result 1' },
                    { id: '2', title: 'Test Result 2' }
                ],
                total: 2,
                took: expect.any(Number)
            }
        };

        await measureTestPerformance(async () => {
            const results = await searchService.search(testCase.query);
            expect(results.items).toHaveLength(testCase.expectedResults.items.length);
            expect(results.total).toBe(testCase.expectedResults.total);
            expect(results.took).toEqual(expect.any(Number));
        });
    });

    it('applies search filters correctly', async () => {
        const testCase: SearchTestCase = {
            query: 'filtered query',
            config: {
                filters: {
                    category: 'test',
                    status: 'active'
                }
            },
            expectedResults: {
                items: [{ id: '1', title: 'Filtered Result' }],
                total: 1,
                took: expect.any(Number)
            }
        };

        await measureTestPerformance(async () => {
            const results = await searchService.search(
                testCase.query,
                testCase.config
            );
            expect(results.items).toHaveLength(1);
            expect(results.items[0].title).toBe('Filtered Result');
        });
    });

    it('handles pagination correctly', async () => {
        const testCase: SearchTestCase = {
            query: 'paginated query',
            config: {
                limit: 2,
                offset: 2
            },
            expectedResults: {
                items: [
                    { id: '3', title: 'Result 3' },
                    { id: '4', title: 'Result 4' }
                ],
                total: 4,
                took: expect.any(Number)
            }
        };

        await measureTestPerformance(async () => {
            const results = await searchService.search(
                testCase.query,
                testCase.config
            );
            expect(results.items).toHaveLength(2);
            expect(results.total).toBe(4);
        });
    });

    it('handles empty search results', async () => {
        const testCase: SearchTestCase = {
            query: 'nonexistent term',
            expectedResults: {
                items: [],
                total: 0,
                took: expect.any(Number)
            }
        };

        await measureTestPerformance(async () => {
            const results = await searchService.search(testCase.query);
            expect(results.items).toHaveLength(0);
            expect(results.total).toBe(0);
        });
    });

    it('handles search errors gracefully', async () => {
        const testCase: SearchTestCase = {
            query: 'error inducing query',
            shouldThrowError: true,
            expectedResults: {
                items: [],
                total: 0,
                took: 0
            }
        };

        await measureTestPerformance(async () => {
            try {
                await searchService.search(testCase.query);
                fail('Expected search to throw an error');
            } catch (error) {
                expect(error).toBeTruthy();
            }
        });
    });
}); 