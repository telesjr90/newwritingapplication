import React from 'react';
import { renderHook, act } from '@testing-library/react-hooks';
import { AnalysisProvider, useAnalysis } from '../AnalysisContext';
import { mockAnalysisResult } from '../../tests/utils/testHelpers';

describe('AnalysisContext', () => {
    it('provides analysis state and methods', () => {
        const wrapper = ({ children }: { children: React.ReactNode }) => (
            <AnalysisProvider>{children}</AnalysisProvider>
        );

        const { result } = renderHook(() => useAnalysis(), { wrapper });

        expect(result.current.analysis).toBeNull();
        expect(result.current.isLoading).toBeFalsy();
        expect(typeof result.current.setAnalysis).toBe('function');
        expect(typeof result.current.clearAnalysis).toBe('function');
        expect(typeof result.current.setIsLoading).toBe('function');
    });

    it('updates analysis state', () => {
        const wrapper = ({ children }: { children: React.ReactNode }) => (
            <AnalysisProvider>{children}</AnalysisProvider>
        );

        const { result } = renderHook(() => useAnalysis(), { wrapper });
        const mockAnalysis = mockAnalysisResult();

        act(() => {
            result.current.setAnalysis(mockAnalysis);
        });

        expect(result.current.analysis).toEqual(mockAnalysis);
    });

    it('clears analysis state', () => {
        const wrapper = ({ children }: { children: React.ReactNode }) => (
            <AnalysisProvider>{children}</AnalysisProvider>
        );

        const { result } = renderHook(() => useAnalysis(), { wrapper });
        const mockAnalysis = mockAnalysisResult();

        act(() => {
            result.current.setAnalysis(mockAnalysis);
            result.current.clearAnalysis();
        });

        expect(result.current.analysis).toBeNull();
    });
}); 