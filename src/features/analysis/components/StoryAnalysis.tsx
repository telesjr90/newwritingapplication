import { Box, Grid, Paper, Typography } from '@mui/material';
import React, { useState } from 'react';
import { Character, DramaticaAnalysis } from '@/features/analysis/components/types/dramatica';
import { logger } from '@/features/analysis/components/utils/logger';
import { CharacterDetails } from '@/features/analysis/components/visualization/CharacterDetails';
import { CharacterNetwork } from '@/features/analysis/components/visualization/CharacterNetwork/CharacterNetwork';

interface StoryAnalysisProps {
  analysis: DramaticaAnalysis;
  onCharacterSelect?: (character: Character) => void;
}

export const StoryAnalysis: React.FC<StoryAnalysisProps> = ({
  analysis,
  onCharacterSelect,
}) => {
  const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(null);

  const handleCharacterSelect = (character: Character) => {
    try {
      setSelectedCharacter(character);
      if (onCharacterSelect) {
        onCharacterSelect(character);
      }
    } catch (error) {
      logger.error('Error handling character selection', { error, character });
    }
  };

  const renderAnalysisSummary = () => {
    const { summary } = analysis;
    return (
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" gutterBottom>
          Story Analysis
        </Typography>
        <Typography variant="body1" paragraph>
          Confidence: {(analysis.confidence * 100).toFixed(1)}%
        </Typography>
        {summary.mainCharacter && (
          <Typography variant="body1">
            Main Character: {summary.mainCharacter}
          </Typography>
        )}
        {summary.antagonist && (
          <Typography variant="body1">
            Antagonist: {summary.antagonist}
          </Typography>
        )}
        {summary.mainConflict && (
          <Typography variant="body1" paragraph>
            Main Conflict: {summary.mainConflict}
          </Typography>
        )}
        {summary.themes.length > 0 && (
          <>
            <Typography variant="subtitle1" gutterBottom>
              Themes:
            </Typography>
            <Box component="ul" sx={{ mt: 0 }}>
              {summary.themes.map((theme, index) => (
                <Typography
                  key={index}
                  component="li"
                  variant="body1"
                >
                  {theme}
                </Typography>
              ))}
            </Box>
          </>
        )}
      </Box>
    );
  };

  return (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Paper sx={{ p: 3 }}>
          {renderAnalysisSummary()}
        </Paper>
      </Grid>
      <Grid item xs={12} md={8}>
        <Paper
          sx={{
            p: 2,
            height: '600px',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <Typography variant="h6" gutterBottom>
            Character Network
          </Typography>
          <Box sx={{ flexGrow: 1, minHeight: 0 }}>
            <CharacterNetwork
              characters={analysis.elements.filter(el => el.type === 'character') as Character[]}
              relationships={analysis.relationships}
              onCharacterSelect={handleCharacterSelect}
            />
          </Box>
        </Paper>
      </Grid>
      <Grid item xs={12} md={4}>
        <Paper sx={{ p: 2 }}>
          {selectedCharacter ? (
            <CharacterDetails
              character={selectedCharacter}
              onTraitClick={trait => {
                logger.info('Character trait clicked', { trait });
              }}
              onMentionClick={mention => {
                logger.info('Character mention clicked', { mention });
              }}
            />
          ) : (
            <Box
              sx={{
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: '200px',
              }}
            >
              <Typography variant="body1" color="text.secondary">
                Select a character to view details
              </Typography>
            </Box>
          )}
        </Paper>
      </Grid>
      <Grid item xs={12}>
        <Paper sx={{ p: 2 }}>
          <Typography variant="subtitle2" color="text.secondary">
            Analysis completed in {analysis.metadata.processingTimeMs}ms
          </Typography>
          <Typography variant="caption" color="text.secondary" display="block">
            Analyzer version: {analysis.metadata.analyzerVersion}
          </Typography>
        </Paper>
      </Grid>
    </Grid>
  );
};

