import styles from '@/features/analysis/components/sections/CharacterAnalysis.module.scss';
import { Check as CheckIcon, Person as PersonIcon } from '@mui/icons-material';
import { Box, Card, CardContent, Chip, Typography } from '@mui/material';
import React from 'react';

interface Character {
  name: string;
  role: string;
  traits: string[];
}

interface CharacterAnalysisProps {
  characters: Character[];
  content: string;
}

export const CharacterAnalysis: React.FC<CharacterAnalysisProps> = ({ characters, content }) => {
  // Helper function to find character mentions in content
  const findCharacterMentions = (name: string): string[] => {
    const sentences = content.split(/[.!?]+/);
    return sentences
      .filter(sentence => sentence.toLowerCase().includes(name.toLowerCase()))
      .map(sentence => sentence.trim())
      .filter(Boolean);
  };

  // Helper function to analyze character's role in the scene
  const analyzeCharacterRole = (character: Character): string => {
    const mentions = findCharacterMentions(character.name);
    const mentionCount = mentions.length;

    if (mentionCount === 0) {
      return 'Not present in this scene';
    }

    switch (character.role.toLowerCase()) {
      case 'protagonist':
        return `Central character with ${mentionCount} mentions, driving the scene's action`;
      case 'antagonist':
        return `Creates conflict or tension with ${mentionCount} appearances`;
      case 'supporting':
        return `Provides support or context with ${mentionCount} interactions`;
      default:
        return `Appears ${mentionCount} times in the scene`;
    }
  };

  return (
    <Card className={styles.section}>
      <CardContent>
        <Box display="flex" alignItems="center" mb={2}>
          <PersonIcon sx={{ mr: 1 }} />
          <Typography variant="h6" component="h2">
            Character Analysis
          </Typography>
        </Box>

        <Box className={styles.characterList}>
          {characters.map((character, index) => (
            <Box key={index} className={styles.characterItem}>
              <Box className={styles.characterContent}>
                <Box className={styles.characterHeader}>
                  <Typography variant="h6" className={styles.characterName}>
                    {character.name}
                  </Typography>
                  <Chip
                    label={character.role}
                    color="primary"
                    variant="outlined"
                    size="small"
                    className={styles.characterRole}
                  />
                </Box>

                <Box className={styles.traits}>
                  {character.traits.map((trait, i) => (
                    <Chip
                      key={i}
                      icon={<CheckIcon />}
                      label={trait}
                      variant="outlined"
                      size="small"
                      className={styles.trait}
                    />
                  ))}
                </Box>

                <Typography variant="body2" className={styles.analysis}>
                  {analyzeCharacterRole(character)}
                </Typography>

                <Box className={styles.mentions}>
                  {findCharacterMentions(character.name).map((mention, i) => (
                    <Typography
                      key={i}
                      variant="body2"
                      color="textSecondary"
                      className={styles.mention}
                    >
                      "{mention}"
                    </Typography>
                  ))}
                </Box>
              </Box>
            </Box>
          ))}
        </Box>
      </CardContent>
    </Card>
  );
};
