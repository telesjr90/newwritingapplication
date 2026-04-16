import { useState, useCallback, useEffect } from 'react';
import { useAnalysis } from '@/hooks/contexts/AnalysisContext';
import { useMonitoring } from '@/hooks/contexts/MonitoringContext';
import type { TextAnalysis, AnalysisOptions } from '@/hooks/types/analysis';

export function useAnalysisState(initialOptions?: AnalysisOptions) {
    const { 
        analysis, 
        state, 
        startAnalysis, 
        updateAnalysis, 
        setOptions 
    } = useAnalysis();
    const { logEvent } = useMonitoring();
    const [isProcessing, setIsProcessing] = useState(false);

    useEffect(() => {
        if (initialOptions) {
            setOptions(initialOptions);
        }
    }, [initialOptions, setOptions]);

    const processText = useCallback(async (text: string) => {
        setIsProcessing(true);
        logEvent('analysis', { action: 'start', textLength: text.length });

        try {
            await startAnalysis(text);
            logEvent('analysis', { action: 'complete' });
        } catch (error) {
            logEvent('analysis', { action: 'error', error: error.message });
            throw error;
        } finally {
            setIsProcessing(false);
        }
    }, [startAnalysis, logEvent]);

    const updateResults = useCallback((newAnalysis: TextAnalysis) => {
        updateAnalysis(newAnalysis);
        logEvent('analysis', { action: 'update' });
    }, [updateAnalysis, logEvent]);

    return {
        analysis,
        state,
        isProcessing,
        processText,
        updateResults
    };
} 
