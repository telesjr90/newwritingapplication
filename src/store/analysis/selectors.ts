import { createSelector } from '@reduxjs/toolkit';
import { RootState } from '@/store/analysis/store';
import { AnalysisState } from '@/store/analysis/slice';

export const selectAnalysisState = (state: RootState): AnalysisState => state.analysis;

export const selectContent = createSelector(
    selectAnalysisState,
    (state) => state.content
);

export const selectMetrics = createSelector(
    selectAnalysisState,
    (state) => state.metrics
);

export const selectSuggestions = createSelector(
    selectAnalysisState,
    (state) => state.suggestions
);

export const selectBeliefs = createSelector(
    selectAnalysisState,
    (state) => state.beliefs
);

export const selectBeliefNetwork = createSelector(
    selectAnalysisState,
    (state) => state.beliefNetwork
);

export const selectBeliefConflicts = createSelector(
    selectAnalysisState,
    (state) => state.beliefConflicts
);

export const selectBeliefChanges = createSelector(
    selectAnalysisState,
    (state) => state.beliefChanges
);

export const selectBeliefImpacts = createSelector(
    selectAnalysisState,
    (state) => state.beliefImpacts
);

export const selectBeliefAnalysisStatus = createSelector(
    selectAnalysisState,
    (state) => state.beliefAnalysisStatus
);

export const selectBeliefAnalysisError = createSelector(
    selectAnalysisState,
    (state) => state.beliefAnalysisError
);

export const selectBeliefNetworkMetrics = createSelector(
    selectBeliefNetwork,
    (network) => network?.metadata
);

export const selectBeliefsByType = createSelector(
    selectBeliefs,
    (beliefs) => ({
        core: beliefs.filter((b) => b.type === 'core'),
        supporting: beliefs.filter((b) => b.type === 'supporting'),
        conflicting: beliefs.filter((b) => b.type === 'conflicting')
    })
);

export const selectBeliefImpactsByTarget = createSelector(
    selectBeliefImpacts,
    (impacts) => {
        const byTarget = {
            characters: [] as typeof impacts,
            plot: [] as typeof impacts,
            themes: [] as typeof impacts
        };

        impacts.forEach((impact) => {
            impact.impacts.forEach((i) => {
                switch (i.targetType) {
                    case 'character':
                        byTarget.characters.push(impact);
                        break;
                    case 'plot':
                        byTarget.plot.push(impact);
                        break;
                    case 'theme':
                        byTarget.themes.push(impact);
                        break;
                }
            });
        });

        return byTarget;
    }
);

export const selectBeliefConflictsByType = createSelector(
    selectBeliefConflicts,
    (conflicts) => ({
        direct: conflicts.filter((c) => c.type === 'direct'),
        indirect: conflicts.filter((c) => c.type === 'indirect')
    })
);

export const selectBeliefChangesByType = createSelector(
    selectBeliefChanges,
    (changes) => ({
        strengthened: changes.filter((c) => c.type === 'strengthened'),
        weakened: changes.filter((c) => c.type === 'weakened'),
        modified: changes.filter((c) => c.type === 'modified'),
        abandoned: changes.filter((c) => c.type === 'abandoned')
    })
); 
