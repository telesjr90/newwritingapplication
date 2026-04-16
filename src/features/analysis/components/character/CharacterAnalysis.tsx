import { Box, Card, CardContent, Grid, Typography } from '@mui/material';
import { useCharacterAnalysis } from '@/features/analysis/components/character/hooks/useCharacterAnalysis';
import { CharacterAnalysisResult } from '@/features/analysis/components/character/types';
import { CharacterArcs } from '@/features/analysis/components/character/CharacterArcs';
import { CharacterDetails } from '@/features/analysis/components/character/CharacterDetails';
import { CharacterList } from '@/features/analysis/components/character/CharacterList';
import { CharacterNetwork } from '@/features/analysis/components/visualization/CharacterNetwork/CharacterNetwork';

interface CharacterAnalysisProps {
  data: CharacterAnalysisResult;
}

export const CharacterAnalysis = ({ data }: CharacterAnalysisProps) => {
  const {
    characters,
    selectedCharacter,
    setSelectedCharacter,
    relationships,
    arcs,
    isLoading,
    error,
    updateCharacterTrait,
  } = useCharacterAnalysis({
    initialData: data,
  });

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" p={4}>
        <Typography>Loading character analysis...</Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" p={4}>
        <Typography color="error">{error.message}</Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Grid container spacing={3}>
        {/* Character List */}
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Characters
              </Typography>
              <CharacterList
                characters={characters}
                selectedCharacter={selectedCharacter}
                onSelect={setSelectedCharacter}
              />
            </CardContent>
          </Card>
        </Grid>

        {/* Character Details */}
        <Grid item xs={12} md={5}>
          <Card>
            <CardContent>
              {selectedCharacter ? (
                <CharacterDetails
                  character={selectedCharacter}
                  onTraitUpdate={updateCharacterTrait}
                />
              ) : (
                <Typography>Select a character to view details</Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Character Network */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Character Network
              </Typography>
              <CharacterNetwork
                characters={characters}
                relationships={relationships}
                selectedCharacter={selectedCharacter}
                onSelect={setSelectedCharacter}
              />
            </CardContent>
          </Card>
        </Grid>

        {/* Character Arcs */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Character Arcs
              </Typography>
              <CharacterArcs
                arcs={arcs}
                selectedCharacter={selectedCharacter}
              />
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

