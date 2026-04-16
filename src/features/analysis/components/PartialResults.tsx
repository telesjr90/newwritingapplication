import { Box, Card, Chip, Stack, Typography } from '@mui/material';
import React from 'react';
import { AnalysisResult, AnalysisType } from '@/features/analysis/components/types/analysis';
import { AnalysisProgress } from '@/features/analysis/components/types/progress';

interface PartialResultsProps {
  type: AnalysisType;
  results: AnalysisResult;
  progress: AnalysisProgress;
  onCancel?: () => void;
  className?: string;
}

export const PartialResults: React.FC<PartialResultsProps> = ({
  type,
  results,
  progress,
  onCancel,
  className,
}) => {
  const renderCharacterResults = () => {
    return results.characters?.map((character, index) => (
      <Card key={index} sx={{ p: 2, mb: 2 }}>
        <Stack spacing={2}>
          <Box>
            <Typography variant="h6" gutterBottom>
              {character.name}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {character.description}
            </Typography>
          </Box>
          <Stack direction="row" spacing={1}>
            <Chip
              label={`Role: ${character.role}`}
              color="primary"
              variant="outlined"
              size="small"
            />
            <Chip
              label={`Importance: ${character.importance}`}
              color="secondary"
              variant="outlined"
              size="small"
            />
          </Stack>
        </Stack>
      </Card>
    ));
  };

  const renderThemeResults = () => {
    return results.themes?.map((theme, index) => (
      <Card key={index} sx={{ p: 2, mb: 2 }}>
        <Stack spacing={2}>
          <Box>
            <Typography variant="h6" gutterBottom>
              {theme.name}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {theme.description}
            </Typography>
          </Box>
          <Chip
            label={`Significance: ${theme.significance}`}
            color="primary"
            variant="outlined"
            size="small"
          />
        </Stack>
      </Card>
    ));
  };

  const renderPlotResults = () => {
    return results.plot?.map((event, index) => (
      <Box key={index} sx={{ mb: 2 }}>
        <Chip
          label={`${event.type}: ${event.description}`}
          color={event.type === 'major' ? 'primary' : 'default'}
          sx={{ mb: 1 }}
        />
        <Typography variant="body2" color="text.secondary">
          {event.impact}
        </Typography>
      </Box>
    ));
  };

  const renderGeneralResults = () => {
    return results.general?.map((item, index) => (
      <Card key={index} sx={{ p: 2, mb: 2 }}>
        <Typography variant="body1">
          {item.content}
        </Typography>
      </Card>
    ));
  };

  const renderContent = () => {
    switch (type) {
      case 'character':
        return renderCharacterResults();
      case 'theme':
        return renderThemeResults();
      case 'plot':
        return renderPlotResults();
      case 'general':
        return renderGeneralResults();
      default:
        return null;
    }
  };

  return (
    <Box className={className}>
      {renderContent()}
    </Box>
  );
};
