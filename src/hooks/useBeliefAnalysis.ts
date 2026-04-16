import { useCallback, useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { BeliefDetector } from '@/hooks/services/BeliefDetector';
import { BeliefDetectionOptions, BeliefAnalysisResult } from '@/hooks/types/belief-system';
import { selectAnalysisState } from '@/hooks/store/analysis/selectors';
import {
    setBeliefs,
    setBeliefNetwork,
    setBeliefConflicts,
    setBeliefChanges,
    setBeliefImpacts,
    setBeliefAnalysisStatus,
    setBeliefAnalysisError
} from '@/hooks/store/analysis/slice';

// TODO: Replace with actual NLP model
const mockNlpModel = {
    extractSentences: async (text: string) => text.split('.').filter(s => s.trim()),
    assessBeliefConfidence: async () => 0.8,
    findDirectEvidence: async () => [],
    findIndirectEvidence: async () => [],
    findImpliedEvidence: async () => [],
    assessBeliefImportance: async () => 0.7,
    calculateSimilarity: async () => 0.5,
    assessAgreement: async () => 0.6,
    assessConflictDirectness: async () => 0.4,
    assessCharacterImpact: async () => ({ strength: 0.5, description: 'Impact on character' }),
    assessPlotImpact: async () => ({ strength: 0.4, description: 'Impact on plot' }),
    assessThemeImpact: async () => ({ strength: 0.6, description: 'Impact on theme' })
};

const defaultOptions: BeliefDetectionOptions = {
    minConfidence: 0.5,
    maxBeliefs: 50,
    includeIndirectEvidence: true,
    includeImpliedBeliefs: true,
    contextWindowSize: 3,
    trackChanges: true
};

export const useBeliefAnalysis = () => {
    const dispatch = useDispatch();
    const {
        beliefs,
        beliefNetwork,
        beliefConflicts,
        beliefChanges,
        beliefImpacts,
        beliefAnalysisStatus,
        beliefAnalysisError
    } = useSelector(selectAnalysisState);

    const beliefDetector = useMemo(
        () => new BeliefDetector(mockNlpModel),
        []
    );

    const analyzeBeliefs = useCallback(async (
        text: string,
        options: Partial<BeliefDetectionOptions> = {}
    ) => {
        try {
            dispatch(setBeliefAnalysisStatus('loading'));
            dispatch(setBeliefAnalysisError(null));

            const result: BeliefAnalysisResult = await beliefDetector.detectBeliefs(
                text,
                { ...defaultOptions, ...options }
            );

            dispatch(setBeliefs(result.network.nodes));
            dispatch(setBeliefNetwork(result.network));
            dispatch(setBeliefConflicts(result.conflicts));
            dispatch(setBeliefChanges(result.changes));
            dispatch(setBeliefImpacts(result.impacts));
            dispatch(setBeliefAnalysisStatus('success'));
        } catch (error) {
            dispatch(setBeliefAnalysisStatus('error'));
            dispatch(setBeliefAnalysisError(error.message));
        }
    }, [beliefDetector, dispatch]);

    const analyzeBeliefNetwork = useCallback(async () => {
        if (!beliefs.length) {return;}

        try {
            dispatch(setBeliefAnalysisStatus('loading'));
            dispatch(setBeliefAnalysisError(null));

            const network = await beliefDetector.analyzeBeliefNetwork(beliefs);
            dispatch(setBeliefNetwork(network));
            dispatch(setBeliefAnalysisStatus('success'));
        } catch (error) {
            dispatch(setBeliefAnalysisStatus('error'));
            dispatch(setBeliefAnalysisError(error.message));
        }
    }, [beliefs, beliefDetector, dispatch]);

    const detectConflicts = useCallback(async () => {
        if (!beliefNetwork) {return;}

        try {
            dispatch(setBeliefAnalysisStatus('loading'));
            dispatch(setBeliefAnalysisError(null));

            const conflicts = await beliefDetector.detectConflicts(beliefNetwork);
            dispatch(setBeliefConflicts(conflicts));
            dispatch(setBeliefAnalysisStatus('success'));
        } catch (error) {
            dispatch(setBeliefAnalysisStatus('error'));
            dispatch(setBeliefAnalysisError(error.message));
        }
    }, [beliefNetwork, beliefDetector, dispatch]);

    const trackChanges = useCallback(async (
        previousNetwork = beliefNetwork,
        currentNetwork = beliefNetwork
    ) => {
        if (!previousNetwork || !currentNetwork) {return;}

        try {
            dispatch(setBeliefAnalysisStatus('loading'));
            dispatch(setBeliefAnalysisError(null));

            const changes = await beliefDetector.trackBeliefChanges(
                previousNetwork,
                currentNetwork
            );
            dispatch(setBeliefChanges(changes));
            dispatch(setBeliefAnalysisStatus('success'));
        } catch (error) {
            dispatch(setBeliefAnalysisStatus('error'));
            dispatch(setBeliefAnalysisError(error.message));
        }
    }, [beliefNetwork, beliefDetector, dispatch]);

    const assessImpacts = useCallback(async (
        context: Parameters<typeof beliefDetector.assessImpact>[1]
    ) => {
        if (!beliefs.length) {return;}

        try {
            dispatch(setBeliefAnalysisStatus('loading'));
            dispatch(setBeliefAnalysisError(null));

            const impacts = await Promise.all(
                beliefs.map(async belief => ({
                    beliefId: belief.id,
                    impacts: await beliefDetector.assessImpact(belief, context)
                }))
            );
            dispatch(setBeliefImpacts(impacts));
            dispatch(setBeliefAnalysisStatus('success'));
        } catch (error) {
            dispatch(setBeliefAnalysisStatus('error'));
            dispatch(setBeliefAnalysisError(error.message));
        }
    }, [beliefs, beliefDetector, dispatch]);

    useEffect(() => {
        if (beliefs.length && !beliefNetwork) {
            analyzeBeliefNetwork();
        }
    }, [beliefs, beliefNetwork, analyzeBeliefNetwork]);

    useEffect(() => {
        if (beliefNetwork && !beliefConflicts.length) {
            detectConflicts();
        }
    }, [beliefNetwork, beliefConflicts, detectConflicts]);

    return {
        beliefs,
        beliefNetwork,
        beliefConflicts,
        beliefChanges,
        beliefImpacts,
        status: beliefAnalysisStatus,
        error: beliefAnalysisError,
        analyzeBeliefs,
        analyzeBeliefNetwork,
        detectConflicts,
        trackChanges,
        assessImpacts
    };
}; 
