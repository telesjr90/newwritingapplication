import React from 'react';
import { useTraitAnalysis } from '@/features/analysis/components/hooks/useTraitAnalysis';
import { TraitChart } from '@/features/analysis/components/visualization/TraitChart';
import { TraitList } from '@/features/analysis/components/TraitList';
import { RelationshipNetwork } from '@/features/analysis/components/visualization/RelationshipNetwork';
import { ProgressionTimeline } from '@/features/analysis/components/visualization/ProgressionTimeline';
import { Character, Trait } from '@/features/analysis/components/types/analysis';

interface TraitAnalysisViewProps {
  character: Character;
}

export const TraitAnalysisView: React.FC<TraitAnalysisViewProps> = ({ character }) => {
  const { analysis, loading, error } = useTraitAnalysis(character.id);

  if (loading) {
    return (
      <div className="trait-analysis-loading">
        <div className="spinner" />
        <p>Analyzing character traits...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="trait-analysis-error">
        <p>Error: {error.message}</p>
        <button onClick={() => window.location.reload()}>Retry</button>
      </div>
    );
  }

  const traitsByType = analysis.traits.reduce((acc, trait) => {
    if (!acc[trait.type]) {
      acc[trait.type] = [];
    }
    acc[trait.type].push(trait);
    return acc;
  }, {} as Record<Trait['type'], Trait[]>);

  return (
    <div className="trait-analysis-view">
      <header className="analysis-header">
        <h2>Character Analysis: {character.name}</h2>
        <div className="analysis-meta">
          <span>Last updated: {new Date(analysis.timestamp).toLocaleString()}</span>
          <span>Traits analyzed: {analysis.traits.length}</span>
        </div>
      </header>

      <div className="analysis-content">
        <section className="trait-overview">
          <h3>Trait Overview</h3>
          <TraitChart traits={analysis.traits} />
        </section>

        <section className="trait-details">
          <h3>Detailed Analysis</h3>
          {Object.entries(traitsByType).map(([type, traits]) => (
            <div key={type} className="trait-category">
              <h4>{type.charAt(0).toUpperCase() + type.slice(1)} Traits</h4>
              <TraitList traits={traits} />
            </div>
          ))}
        </section>

        <section className="relationship-analysis">
          <h3>Relationship Network</h3>
          <RelationshipNetwork relationships={analysis.relationships} />
        </section>

        <section className="character-progression">
          <h3>Character Progression</h3>
          <ProgressionTimeline progression={analysis.progression} />
        </section>
      </div>

      <footer className="analysis-footer">
        <div className="confidence-score">
          <span>Average Confidence Score:</span>
          <span className="score">
            {(analysis.traits.reduce((sum, trait) => sum + trait.confidence, 0) / analysis.traits.length).toFixed(2)}
          </span>
        </div>
      </footer>
    </div>
  );
}; 
