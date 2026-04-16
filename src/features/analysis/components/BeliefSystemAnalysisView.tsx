import React, { useEffect, useState } from 'react';
import { useAnalysis } from '@/features/analysis/components/contexts/AnalysisContext';
import { BeliefAnalysisResult, BeliefSystem } from '@/features/analysis/components/types/belief';
import { BeliefSystemAnalyzer } from '@/analysis/engines/dramatica/components/utils/beliefSystemAnalyzer';
import { ErrorBoundary } from '@/features/analysis/components/common/ErrorBoundary';
import { Loader } from '@/features/analysis/components/common/Loader';
import { BeliefGraph } from '@/features/analysis/components/BeliefGraph';
import styles from 'BeliefSystemAnalysisView.module.scss';
import { MetricsDisplay } from '@/features/analysis/components/MetricsDisplay';
import { PatternList } from '@/features/analysis/components/PatternList';

export const BeliefSystemAnalysisView: React.FC = () => {
  const { currentSystem, updateAnalysis } = useAnalysis();
  const [result, setResult] = useState<BeliefAnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const analyzer = new BeliefSystemAnalyzer();

  useEffect(() => {
    if (currentSystem) {
      analyzeSystem(currentSystem);
    }
  }, [currentSystem]);

  const analyzeSystem = async (system: BeliefSystem) => {
    setLoading(true);
    setError(null);

    try {
      const analysisResult = await analyzer.analyzeBeliefSystem(system);
      setResult(analysisResult);
      updateAnalysis(analysisResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis failed');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loader message="Analyzing belief system..." />;
  }

  if (error) {
    return (
      <div className={styles.error}>
        <h3>Analysis Error</h3>
        <p>{error}</p>
      </div>
    );
  }

  if (!result) {
    return (
      <div className={styles.empty}>
        <p>No belief system to analyze. Please select or upload a system.</p>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className={styles.container}>
        <header className={styles.header}>
          <h1 className={styles.title}>Belief System Analysis</h1>
          <p className={styles.timestamp}>
            Analysis completed at {result.timestamp.toLocaleString()}
          </p>
        </header>

        <div className={styles.grid}>
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Detected Patterns</h2>
            <PatternList patterns={result.patterns} />
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>System Metrics</h2>
            <MetricsDisplay metrics={result.metrics} />
          </section>
        </div>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Belief Network Visualization</h2>
          <BeliefGraph nodes={result.graph} />
        </section>
      </div>
    </ErrorBoundary>
  );
};

