import type { AnalysisResult, RequestInit } from '../../types';
import { generateMockAnalysisResponse } from './mockDataGenerators';

export const mockApiResponse = <T>(data: T): Promise<T> => 
    Promise.resolve(data);

export const mockApiError = (message: string): Promise<never> =>
    Promise.reject(new Error(message));

export const mockAnalysisApi = {
    analyze: jest.fn((text: string): Promise<AnalysisResult> => 
        mockApiResponse(generateMockAnalysisResponse())),
    
    getAnalysis: jest.fn((id: string): Promise<AnalysisResult> =>
        mockApiResponse(generateMockAnalysisResponse())),
    
    updateAnalysis: jest.fn((id: string, data: Partial<AnalysisResult>): Promise<AnalysisResult> =>
        mockApiResponse({
            ...generateMockAnalysisResponse(),
            ...data,
            metadata: {
                ...generateMockAnalysisResponse().metadata,
                ...data.metadata
            }
        }))
};

export const setupApiMocks = () => {
    const fetchMock = jest.fn((input: string | URL | Request, init?: RequestInit) => 
        Promise.resolve({
            ok: true,
            json: () => Promise.resolve(generateMockAnalysisResponse())
        } as Response));

    global.fetch = fetchMock as typeof global.fetch;

    return {
        mockAnalysisApi,
        fetch: fetchMock
    };
}; 