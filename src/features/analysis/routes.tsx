import React from 'react';
import { RouteObject } from 'react-router-dom';
import { AnalysisDashboard } from './components/AnalysisDashboard';
import type { AnalysisResultsProps } from './components/AnalysisResults';
import { CharacterAnalysisPanel } from './components/CharacterAnalysisPanel';
import { EmotionAnalysisPanel } from './components/EmotionAnalysisPanel';
import { SceneAnalysisPanel } from './components/SceneAnalysisPanel';
import { StoryPointsPanel } from './components/StoryPointsPanel';
import { StyleMetricsPanel } from './components/StyleMetricsPanel';
import { ThemeAnalysisPanel } from './components/ThemeAnalysisPanel';

const defaultProps: AnalysisResultsProps = {
  isLoading: false,
  results: null,
  error: null,
};

export const analysisRoutes: RouteObject[] = [
  {
    path: 'analysis',
    element: <AnalysisDashboard />,
    children: [
      {
        path: '',
        element: <CharacterAnalysisPanel />,
      },
      {
        path: 'characters',
        element: <CharacterAnalysisPanel />,
      },
      {
        path: 'themes',
        element: <ThemeAnalysisPanel />,
      },
      {
        path: 'style',
        element: <StyleMetricsPanel />,
      },
      {
        path: 'emotions',
        element: <EmotionAnalysisPanel />,
      },
      {
        path: 'scenes',
        element: <SceneAnalysisPanel />,
      },
      {
        path: 'story-points',
        element: <StoryPointsPanel />,
      },
    ],
  },
];
