import React, { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from 'store';
import CharacterGraph from '@/features/visualization/components/visualizations/CharacterGraph';
import CharacterList from '@/features/visualization/components/visualizations/CharacterList';
import VisualizationControls from '@/features/visualization/components/visualizations/VisualizationControls';
import { filterResults } from '@/features/visualization/components/utils/analysisFilters';

interface Props {
    className?: string;
}

const Visualization: React.FC<Props> = ({ className }) => {
    const results = useSelector((state: RootState) => state.analysis.results);
    const visualizationMode = useSelector(
        (state: RootState) => state.ui.visualizationMode
    );
    const filters = useSelector((state: RootState) => state.ui.filters);

    const filteredResults = useMemo(() => {
        if (!results) {return null;}
        return filterResults(results, filters);
    }, [results, filters]);

    if (!filteredResults) {
        return (
            <div className={`${className} flex items-center justify-center`}>
                <p className="text-gray-500">
                    No analysis results to display
                </p>
            </div>
        );
    }

    return (
        <div className={className}>
            <VisualizationControls className="mb-4" />
            
            <div className="h-full">
                {visualizationMode === 'graph' ? (
                    <CharacterGraph
                        characters={filteredResults.characters}
                        relationships={filteredResults.relationships}
                        className="h-full"
                    />
                ) : (
                    <CharacterList
                        characters={filteredResults.characters}
                        relationships={filteredResults.relationships}
                        traits={filteredResults.traits}
                        className="h-full overflow-auto"
                    />
                )}
            </div>
        </div>
    );
};

export default Visualization; 
