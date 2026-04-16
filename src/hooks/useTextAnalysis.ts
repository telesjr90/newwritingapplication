import { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { TextAnalyzer } from '@/hooks/services/TextAnalyzer';
import { TextAnalysisOptions, TextAnalysisResult } from '@/hooks/types/text-analysis';
import { RootState } from '@/hooks/store/store';
import { setTextAnalysis, setTextAnalysisStatus, setTextAnalysisError } from '@/hooks/store/analysis/slice';

const textAnalyzer = new TextAnalyzer();

export const useTextAnalysis = () => {
    const dispatch = useDispatch();
    const textAnalysis = useSelector((state: RootState) => state.analysis.textAnalysis);
    const status = useSelector((state: RootState) => state.analysis.textAnalysisStatus);
    const error = useSelector((state: RootState) => state.analysis.textAnalysisError);

    const analyzeText = useCallback(async (
        text: string,
        options: TextAnalysisOptions = {
            includeStyleMetrics: true,
            includeReadability: true,
            includeToneAnalysis: true,
            includePacing: true,
            includeGenre: true,
            includeWritingStyle: true,
            minConfidence: 0.5
        }
    ) => {
        try {
            dispatch(setTextAnalysisStatus('loading'));
            const result = await textAnalyzer.analyzeText(text, options);
            dispatch(setTextAnalysis(result));
            dispatch(setTextAnalysisStatus('success'));
            return result;
        } catch (err) {
            const error = err instanceof Error ? err.message : 'An error occurred during text analysis';
            dispatch(setTextAnalysisError(error));
            dispatch(setTextAnalysisStatus('error'));
            throw err;
        }
    }, [dispatch]);

    const calculateStyleMetrics = useCallback(async (text: string) => {
        try {
            return await textAnalyzer.calculateStyleMetrics(text);
        } catch (err) {
            const error = err instanceof Error ? err.message : 'An error occurred calculating style metrics';
            throw new Error(error);
        }
    }, []);

    const calculateReadability = useCallback(async (text: string, targetAudience?: string) => {
        try {
            return await textAnalyzer.calculateReadability(text, targetAudience);
        } catch (err) {
            const error = err instanceof Error ? err.message : 'An error occurred calculating readability';
            throw new Error(error);
        }
    }, []);

    const analyzeTone = useCallback(async (text: string, minConfidence: number = 0.5) => {
        try {
            return await textAnalyzer.analyzeTone(text, { minConfidence });
        } catch (err) {
            const error = err instanceof Error ? err.message : 'An error occurred analyzing tone';
            throw new Error(error);
        }
    }, []);

    const analyzePacing = useCallback(async (text: string) => {
        try {
            return await textAnalyzer.analyzePacing(text);
        } catch (err) {
            const error = err instanceof Error ? err.message : 'An error occurred analyzing pacing';
            throw new Error(error);
        }
    }, []);

    const classifyGenre = useCallback(async (text: string, targetGenre?: string) => {
        try {
            return await textAnalyzer.classifyGenre(text, targetGenre);
        } catch (err) {
            const error = err instanceof Error ? err.message : 'An error occurred classifying genre';
            throw new Error(error);
        }
    }, []);

    const analyzeWritingStyle = useCallback(async (text: string, minConfidence: number = 0.5) => {
        try {
            return await textAnalyzer.analyzeWritingStyle(text, { minConfidence });
        } catch (err) {
            const error = err instanceof Error ? err.message : 'An error occurred analyzing writing style';
            throw new Error(error);
        }
    }, []);

    return {
        textAnalysis,
        status,
        error,
        analyzeText,
        calculateStyleMetrics,
        calculateReadability,
        analyzeTone,
        analyzePacing,
        classifyGenre,
        analyzeWritingStyle
    };
}; 
