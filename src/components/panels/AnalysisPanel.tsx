import React, { useCallback, useState } from 'react';
import { WritingSuggestion } from '@/components/panels/types/muse';
import { NarrativeAnalysis } from '@/components/panels/types/narrative';
import { MetricsPanel } from '@/components/panels/metrics/MetricsPanel';
import styles from 'AnalysisPanel.module.scss';
import { PanelHeader } from '@/components/panels/PanelHeader';
import { SuggestionsPanel } from '@/components/panels/SuggestionsPanel';

interface Tab {
  id: string;
  label: string;
  icon: string;
}

const tabs: Tab[] = [
  { id: 'metrics', label: 'Metrics', icon: 'icon-chart-bar' },
  { id: 'suggestions', label: 'Suggestions', icon: 'icon-lightbulb' },
  { id: 'structure', label: 'Structure', icon: 'icon-flow-tree' },
  { id: 'style', label: 'Style', icon: 'icon-brush' }
];

export interface AnalysisPanelProps {
  metrics?: {
    readability: number;
    clarity: number;
    engagement: number;
    coherence: number;
  };
  content?: string;
  analysis?: NarrativeAnalysis;
  isLoading?: boolean;
  error?: string;
  onApplySuggestion?: (suggestion: WritingSuggestion) => Promise<void>;
  onDismissSuggestion?: (suggestion: WritingSuggestion) => void;
}

export const AnalysisPanel: React.FC<AnalysisPanelProps> = ({
  metrics,
  content,
  analysis,
  isLoading = false,
  error,
  onApplySuggestion,
  onDismissSuggestion
}) => {
  const [activeTab, setActiveTab] = useState<string>('metrics');

  const handleApplySuggestion = useCallback(async (suggestion: WritingSuggestion) => {
    try {
      if (onApplySuggestion) {
        await onApplySuggestion(suggestion);
      }
    } catch (err) {
      console.error('Failed to apply suggestion:', err);
      throw err; // Let the SuggestionsPanel handle the error
    }
  }, [onApplySuggestion]);

  const handleDismissSuggestion = useCallback((suggestion: WritingSuggestion) => {
    try {
      if (onDismissSuggestion) {
        onDismissSuggestion(suggestion);
      }
    } catch (err) {
      console.error('Failed to dismiss suggestion:', err);
      throw err; // Let the SuggestionsPanel handle the error
    }
  }, [onDismissSuggestion]);

  const renderTabContent = () => {
    switch (activeTab) {
      case 'metrics':
        return (
          <MetricsPanel
            metrics={metrics}
            isLoading={isLoading}
            error={error}
          />
        );
      case 'suggestions':
        return (
          <SuggestionsPanel
            isLoading={isLoading}
            error={error}
            content={content}
            analysis={analysis}
            onApplySuggestion={handleApplySuggestion}
            onDismissSuggestion={handleDismissSuggestion}
          />
        );
      case 'structure':
        return <div className={styles.comingSoon}>Structure analysis coming soon</div>;
      case 'style':
        return <div className={styles.comingSoon}>Style analysis coming soon</div>;
      default:
        return null;
    }
  };

  return (
    <div className={styles.analysisPanel}>
      <PanelHeader
        title="Analysis"
        subtitle="Comprehensive analysis of your writing"
      />

      <div className={styles.tabList} role="tablist">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={activeTab === tab.id}
            aria-controls={`${tab.id}-panel`}
            className={`${styles.tabButton} ${activeTab === tab.id ? styles.active : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <i className={`${styles.tabIcon} ${tab.icon}`} aria-hidden="true" />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      <div
        className={styles.tabContent}
        role="tabpanel"
        id={`${activeTab}-panel`}
        aria-labelledby={`${activeTab}-tab`}
      >
        {renderTabContent()}
      </div>
    </div>
  );
};

export default AnalysisPanel;
