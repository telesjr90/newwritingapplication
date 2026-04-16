import styles from '@/features/analysis/components/sections/ThemeAnalysis.module.scss';
import { Box, Card, CardContent, Typography } from '@mui/material';
import React from 'react';

interface ThemeAnalysisProps {
  themes: string[];
  genre: string;
  content: string;
}

export const ThemeAnalysis: React.FC<ThemeAnalysisProps> = ({ themes, genre, content }) => {
  // Helper function to find examples of themes in the content
  const findThemeExamples = (theme: string): string[] => {
    const sentences = content.split(/[.!?]+/);
    return sentences
      .filter(sentence => sentence.toLowerCase().includes(theme.toLowerCase()))
      .map(sentence => sentence.trim())
      .filter(Boolean)
      .slice(0, 2);
  };

  // Get genre-specific theme descriptions
  const getThemeDescription = (theme: string): string => {
    const descriptions: Record<string, Record<string, string>> = {
      Fantasy: {
        Family: 'Exploration of family bonds and chosen family in magical contexts',
        Power: 'The relationship between magical ability and responsibility',
      },
      Mystery: {
        Family: 'Family secrets and their impact on relationships',
        Power: 'Power dynamics in solving mysteries and uncovering truth',
      },
    };

    return (
      descriptions[genre]?.[theme] ||
      `Analysis of ${theme.toLowerCase()} themes in ${genre.toLowerCase()} literature`
    );
  };

  return (
    <Card className={styles.themeAnalysis}>
      <CardContent>
        <Typography variant="h6" component="h2" gutterBottom>
          Theme Analysis
        </Typography>
        <Box className={styles.themeList}>
          {themes.map((theme, index) => {
            const examples = findThemeExamples(theme);

            return (
              <Typography key={index} variant="body1" gutterBottom>
                {theme}
              </Typography>
            );
          })}
        </Box>
        <Box className={styles.genreInfo}>
          <Typography variant="subtitle1" color="textSecondary">
            Genre: {genre}
          </Typography>
        </Box>
        <Typography variant="body2" color="textSecondary">
          {content}
        </Typography>
      </CardContent>
    </Card>
  );
};
