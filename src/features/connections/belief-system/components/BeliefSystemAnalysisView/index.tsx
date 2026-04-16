import { useBeliefAnalysis } from '@/hooks/useBeliefAnalysis';
import React, { useEffect, useState } from 'react';
import { BeliefAnalysisResult, BeliefSystemAnalysisViewProps } from '../../types';
import { BeliefGraph } from '../BeliefGraph';
import { BeliefMetrics } from '../BeliefMetrics';
import { BeliefNetworkGraph } from '../BeliefNetworkGraph';
import styles from './styles.module.scss';

export const BeliefSystemAnalysisView: React.FC<BeliefSystemAnalysisViewProps> = ({
  currentSystem,
  onAnalysisComplete,
}) => {
  const { analyze, loading, error } = useBeliefAnalysis();
  const [result, setResult] = useState<BeliefAnalysisResult | null>(null);
  const [selectedBeliefId, setSelectedBeliefId] = useState<string | null>(null);

  useEffect(() => {
    if (currentSystem) {
      analyzeSystem();
    }
  }, [currentSystem]);

  const analyzeSystem = async () => {
    if (!currentSystem) {
      return;
    }

    try {
      const analysisResult = await analyze(currentSystem);
      setResult(analysisResult);
      onAnalysisComplete?.(analysisResult);
    } catch (err) {
      console.error('Analysis failed:', err);
    }
  };

  if (loading) {
    return (
      <div className={styles.loading} data-testid="belief-system-analysis-loading">
        <div className={styles.spinner} />
        <p>Analyzing belief system...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.error} data-testid="belief-system-analysis-error">
        <h3>Analysis Error</h3>
        <p>{error.message}</p>
        <button onClick={analyzeSystem} className={styles.retryButton}>
          Retry Analysis
        </button>
      </div>
    );
  }

  if (!result) {
    return (
      <div className={styles.empty} data-testid="belief-system-analysis-empty">
        <p>No belief system to analyze. Please select or upload a system.</p>
      </div>
    );
  }

  return (
    <div className={styles.container} data-testid="belief-system-analysis-view">
      <header className={styles.header}>
        <h1 className={styles.title}>Belief System Analysis</h1>
        <div className={styles.timestamp}>
          Analysis completed at {result.timestamp.toLocaleString()}
        </div>
      </header>

      <div className={styles.content}>
        <div className={styles.mainPanel}>
          <section className={styles.networkSection}>
            <h2 className={styles.sectionTitle}>Belief Network</h2>
            <div className={styles.networkContainer}>
              <BeliefNetworkGraph
                beliefs={result.graph}
                relations={currentSystem.relations}
                onBeliefClick={belief => setSelectedBeliefId(belief.id)}
                width={800}
                height={600}
              />
            </div>
          </section>

          <section className={styles.graphSection}>
            <h2 className={styles.sectionTitle}>Belief Distribution</h2>
            <div className={styles.graphContainer}>
              <BeliefGraph
                nodes={result.graph}
                onNodeClick={node => setSelectedBeliefId(node.id)}
                width={800}
                height={400}
              />
            </div>
          </section>
        </div>

        <aside className={styles.sidebar}>
          <section className={styles.metricsSection}>
            <h2 className={styles.sectionTitle}>System Metrics</h2>
            <BeliefMetrics metrics={result.metrics} />
          </section>

          {selectedBeliefId && (
            <section className={styles.detailsSection}>
              <h2 className={styles.sectionTitle}>Selected Belief</h2>
              <div className={styles.beliefDetails}>
                {result.graph.find(b => b.id === selectedBeliefId)?.statement}
              </div>
            </section>
          )}

          <section className={styles.patternsSection}>
            <h2 className={styles.sectionTitle}>Detected Patterns</h2>
            <div className={styles.patternsList}>
              {result.patterns.map(pattern => (
                <div key={pattern.id} className={styles.patternItem}>
                  <h3 className={styles.patternName}>{pattern.name}</h3>
                  <p className={styles.patternDescription}>{pattern.description}</p>
                  <div className={styles.patternConfidence}>
                    Confidence: {(pattern.confidence * 100).toFixed(1)}%
                  </div>
                </div>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
};
