import React, { useCallback, useState } from 'react';
import { TabbedInterface } from 'src/design-system/molecules/TabbedInterface/SmartTabPanel';
import { AnalysisErrorBoundary } from 'src/features/common/ErrorHandling';
import { useAppSelector } from 'src/store/hooks';
import type { AnalysisResult, GraphData } from 'src/types/analysis';
import { CharactersComponent } from '../../components/CharactersComponent';
import { MetricsComponent } from '../../components/MetricsComponent';
import { NetworkGraphComponent } from '../../components/NetworkGraphComponent';
import { useAnalysisWebSocket } from '../../hooks/useAnalysisWebSocket';

interface AnalysisControllerProps {
  documentId: string;
  content: string;
  onAnalysisComplete?: (result: AnalysisResult) => void;
}

export const AnalysisController: React.FC<AnalysisControllerProps> = ({
  documentId,
  content,
  onAnalysisComplete,
}) => {
  const [activeTab, setActiveTab] = useState(0);
  const { results, progress, status } = useAppSelector(state => state.analysis);

  // Use custom WebSocket hook
  const webSocketData = useAnalysisWebSocket(`ws://example.com/analysis/${documentId}`);

  // Transform analysis results for visualization
  const graphData: GraphData = React.useMemo(() => {
    const result = results[documentId];
    if (!result) {
      return { nodes: [], links: [] };
    }

    return {
      nodes: [
        ...result.components.characters.map(char => ({
          id: char.id,
          label: char.name,
          type: 'character',
          data: char,
        })),
        ...result.components.themes.map(theme => ({
          id: theme.id,
          label: theme.name,
          type: 'theme',
          data: theme,
        })),
      ],
      links: result.components.relationships.map(rel => ({
        source: rel.source,
        target: rel.target,
        value: rel.strength,
        type: rel.type,
      })),
    };
  }, [results, documentId]);

  const handleNodeClick = useCallback(node => {
    console.log('Node clicked:', node);
  }, []);

  const analysisResult = results[documentId];

  const tabs = [
    {
      label: 'Network',
      content: <NetworkGraphComponent data={graphData} onNodeClick={handleNodeClick} />,
    },
    {
      label: 'Metrics',
      content: <MetricsComponent analysisResult={analysisResult} />,
    },
    {
      label: 'Characters',
      content: <CharactersComponent characters={analysisResult?.components.characters || []} />,
    },
  ];

  const handleError = (error: Error, errorInfo: React.ErrorInfo) => {
    console.error('Analysis failed:', error, errorInfo);
  };

  const handleReset = () => {
    // Reset analysis state
    dispatch(resetAnalysis());
  };

  return (
    <AnalysisErrorBoundary onError={handleError} onReset={handleReset}>
      <div className="analysis-controller">
        {status === 'loading' && (
          <div className="progress-overlay">
            <div className="progress-bar" style={{ width: `${progress}%` }} />
            <p>Analyzing... {progress}%</p>
          </div>
        )}

        <TabbedInterface
          tabs={tabs}
          defaultTab={activeTab}
          onChange={setActiveTab}
          orientation="horizontal"
        />
      </div>
    </AnalysisErrorBoundary>
  );
};
