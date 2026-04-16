import { useThemeAnalysis } from '@/features/analysis/components/hooks/useThemeAnalysis';
import { ThemeList } from '@/features/analysis/components/ThemeList';
import { ThemeStrengthChart } from '@/features/analysis/components/ThemeStrengthChart';
import { Box, Card, CircularProgress, Typography } from '@mui/material';
import React from 'react';

interface ThemeAnalysisPanelProps {
  documentId: string;
  content: string;
}

export const ThemeAnalysisPanel: React.FC<ThemeAnalysisPanelProps> = ({ documentId, content }) => {
  const { themes, loading, error } = useThemeAnalysis(documentId, content);

  if (error) {
    return (
      <Card sx={{ p: 2, m: 2 }} data-testid="theme-analysis-panel-error">
        <Typography color="error">Error analyzing themes: {error.message}</Typography>
      </Card>
    );
  }

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" p={4} data-testid="theme-analysis-panel-loading">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box data-testid="theme-analysis-panel">
      <Card sx={{ p: 2, m: 2 }}>
        <Typography variant="h6" gutterBottom>
          Theme Strength Over Time
        </Typography>
        <ThemeStrengthChart themes={themes} />
      </Card>

      <Card sx={{ p: 2, m: 2 }}>
        <Typography variant="h6" gutterBottom>
          Theme Analysis
        </Typography>
        <ThemeList themes={themes} />
      </Card>
    </Box>
  );
};
