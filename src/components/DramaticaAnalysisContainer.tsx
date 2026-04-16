import { Box, LinearProgress, Typography } from '@mui/material';
import React, { KeyboardEvent, useEffect, useState } from 'react';
import { BeliefSystemVisualization } from '../design-system/molecules/Visualization/BeliefSystemVisualization';
import { NetworkGraph } from '../design-system/molecules/Visualization/NetworkGraph';
import { ThemeVisualization } from '../design-system/molecules/Visualization/ThemeVisualization';
import { useDramaticaAnalysis } from '../hooks/useDramaticaAnalysis';

export const DramaticaAnalysisContainer: React.FC = () => {
  console.log('DramaticaAnalysisContainer rendering');
  const [value, setValue] = useState<number>(0);
  const [text, setText] = useState<string>('');

  const {
    isAnalyzing,
    progress,
    status,
    result,
    networkData,
    themeData,
    beliefData,
    analyzeText,
    cancelAnalysis,
  } = useDramaticaAnalysis('', {
    onStatusChange: (status, progress) => {
      console.log(`Analysis status: ${status}, progress: ${progress}%`);
    },
    onComplete: result => {
      console.log('Analysis complete:', result);
    },
    onError: error => {
      console.error('Analysis error:', error);
    },
  });

  useEffect(() => {
    console.log('DramaticaAnalysisContainer mounted');

    // Initialize with some sample text for testing
    const sampleText = `John walked into the room, his eyes scanning for Sarah.
    He had been avoiding her since their argument last week, but he knew they needed to talk.
    Sarah noticed him immediately and tensed up. She believed in forgiveness, but trust was harder to rebuild.
    "We need to talk about what happened," John said, his voice barely above a whisper.
    Sarah nodded, "I think it's time we both were honest with each other."`;

    setText(sampleText);

    return (): void => {
      console.log('DramaticaAnalysisContainer unmounted');
    };
  }, []);

  // Add a useEffect to automatically analyze the sample text when in development mode
  useEffect(() => {
    if (process.env.NODE_ENV === 'development' && text && !isAnalyzing && !result) {
      console.log('Auto-analyzing sample text in development mode');
      analyzeText(text, {
        includeCharacters: true,
        includeThemes: true,
        includeBelief: true,
        minConfidence: 0.5,
      });
    }
  }, [text, isAnalyzing, result, analyzeText]);

  useEffect(() => {
    console.log('Analysis state changed:', { isAnalyzing, progress, status });
  }, [isAnalyzing, progress, status]);

  useEffect(() => {
    console.log('Visualization data changed:', {
      networkData: networkData ? 'present' : 'null',
      themeData: themeData ? 'present' : 'null',
      beliefData: beliefData ? 'present' : 'null',
    });
  }, [networkData, themeData, beliefData]);

  const handleTabChange = (event: KeyboardEvent<HTMLButtonElement>, newValue: number): void => {
    // Handle keyboard navigation for tabs
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      const direction = event.key === 'ArrowRight' ? 1 : -1;
      const tabCount = 3; // Total number of tabs
      const newIndex = (value + direction + tabCount) % tabCount;
      setValue(newIndex);
    } else if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      setValue(newValue);
    }
  };

  const handleAnalyzeClick = (e: React.FormEvent): void => {
    e.preventDefault();
    if (text) {
      analyzeText(text, {
        includeCharacters: true,
        includeThemes: true,
        includeBelief: true,
        minConfidence: 0.5,
      });
    }
  };

  return (
    <div
      className="dramatica-analysis-container"
      role="region"
      aria-label="Dramatica Analysis Dashboard"
    >
      <form onSubmit={handleAnalyzeClick} aria-describedby="analysis-form-description">
        <div id="analysis-form-description" className="sr-only">
          Submit your script text for Dramatica analysis
        </div>

        <label htmlFor="script-input" className="form-label">
          Script Content
        </label>
        <textarea
          id="script-input"
          value={text}
          onChange={e => setText(e.target.value)}
          required
          aria-required="true"
          aria-invalid={text.length < 10}
          className="form-control"
        />

        <div className="button-group">
          <button
            type="submit"
            disabled={isAnalyzing || text.length < 10}
            aria-busy={isAnalyzing}
            className="submit-button"
          >
            {isAnalyzing ? 'Analyzing...' : 'Analyze Script'}
          </button>

          {isAnalyzing && (
            <button
              type="button"
              onClick={cancelAnalysis}
              aria-label="Cancel analysis"
              className="cancel-button"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {isAnalyzing && (
        <Box sx={{ width: '100%', mt: 2 }}>
          <LinearProgress
            variant="determinate"
            value={progress}
            aria-label={`Analysis in progress: ${progress}% complete`}
          />
          <Typography variant="caption" sx={{ mt: 0.5, display: 'block' }}>
            {progress}% complete - {status}
          </Typography>
        </Box>
      )}

      {/* Tabs with proper keyboard navigation */}
      <div role="tablist" className="analysis-tabs">
        {['Characters', 'Themes', 'Belief Systems'].map((tab, index) => (
          <button
            key={tab}
            role="tab"
            id={`tab-${tab.toLowerCase().replace(' ', '-')}`}
            aria-selected={value === index}
            aria-controls={`panel-${tab.toLowerCase().replace(' ', '-')}`}
            tabIndex={value === index ? 0 : -1}
            onClick={() => setValue(index)}
            onKeyDown={e => handleTabChange(e, index)}
            className={`tab ${value === index ? 'active' : ''}`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab content with proper ARIA attributes */}
      {['Characters', 'Themes', 'Belief Systems'].map((tab, index) => (
        <div
          key={tab}
          role="tabpanel"
          id={`panel-${tab.toLowerCase().replace(' ', '-')}`}
          aria-labelledby={`tab-${tab.toLowerCase().replace(' ', '-')}`}
          hidden={value !== index}
          className="tab-panel"
        >
          {tab === 'Characters' &&
            (networkData ? (
              <NetworkGraph
                nodes={networkData.nodes}
                edges={networkData.links}
                width={800}
                height={600}
                type="character"
              />
            ) : (
              <Typography variant="body1">No character data available</Typography>
            ))}

          {tab === 'Themes' && (
            <ThemeVisualization
              data={themeData}
              isLoading={isAnalyzing && status !== 'completed'}
            />
          )}

          {tab === 'Belief Systems' && (
            <BeliefSystemVisualization
              data={beliefData}
              isLoading={isAnalyzing && status !== 'completed'}
            />
          )}
        </div>
      ))}
    </div>
  );
};
