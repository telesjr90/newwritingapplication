import {
    Box,
    Card,
    CardContent,
    Chip,
    Divider,
    List,
    ListItem,
    ListItemText,
    Typography,
} from '@mui/material';
import React from 'react';
import { Character, CharacterTrait, Mention } from '@/features/analysis/components/visualization/types/dramatica';
import { logger } from '@/features/analysis/components/visualization/utils/logger';

interface CharacterDetailsProps {
  character: Character;
  onTraitClick?: (trait: CharacterTrait) => void;
  onMentionClick?: (mention: Mention) => void;
}

export const CharacterDetails: React.FC<CharacterDetailsProps> = ({
  character,
  onTraitClick,
  onMentionClick,
}) => {
  const handleTraitClick = (trait: CharacterTrait) => {
    try {
      if (onTraitClick) {
        onTraitClick(trait);
      }
    } catch (error) {
      logger.error('Error handling trait click', { error, trait });
    }
  };

  const handleMentionClick = (mention: Mention) => {
    try {
      if (onMentionClick) {
        onMentionClick(mention);
      }
    } catch (error) {
      logger.error('Error handling mention click', { error, mention });
    }
  };

  const renderTraits = () => {
    if (!character.traits?.length) {return null;}

    return (
      <>
        <Typography variant="h6" gutterBottom>
          Character Traits
        </Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
          {character.traits.map((trait, index) => (
            <Chip
              key={`${trait.name}-${index}`}
              label={trait.name}
              onClick={() => handleTraitClick(trait)}
              color={getSentimentColor(trait.sentiment)}
              sx={{
                opacity: trait.confidence,
                cursor: onTraitClick ? 'pointer' : 'default',
              }}
            />
          ))}
        </Box>
      </>
    );
  };

  const renderMentions = () => {
    if (!character.mentions?.length) {return null;}

    return (
      <>
        <Typography variant="h6" gutterBottom>
          Mentions
        </Typography>
        <List dense>
          {character.mentions.map((mention, index) => (
            <ListItem
              key={`${mention.text}-${index}`}
              onClick={() => handleMentionClick(mention)}
              sx={{
                cursor: onMentionClick ? 'pointer' : 'default',
                '&:hover': onMentionClick
                  ? {
                      backgroundColor: 'action.hover',
                    }
                  : {},
              }}
            >
              <ListItemText
                primary={mention.text}
                secondary={mention.context}
                sx={{
                  opacity: mention.confidence,
                }}
              />
            </ListItem>
          ))}
        </List>
      </>
    );
  };

  return (
    <Card>
      <CardContent>
        <Typography variant="h5" gutterBottom>
          {character.name}
        </Typography>
        {character.archetype && (
          <Typography
            variant="subtitle1"
            color="text.secondary"
            gutterBottom
          >
            {character.archetype}
          </Typography>
        )}
        {character.description && (
          <>
            <Typography variant="body1" paragraph>
              {character.description}
            </Typography>
            <Divider sx={{ my: 2 }} />
          </>
        )}
        {renderTraits()}
        {character.traits?.length && character.mentions?.length && (
          <Divider sx={{ my: 2 }} />
        )}
        {renderMentions()}
      </CardContent>
    </Card>
  );
};

function getSentimentColor(sentiment: number): 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning' {
  if (sentiment >= 0.6) {return 'success';}
  if (sentiment >= 0.2) {return 'primary';}
  if (sentiment >= -0.2) {return 'default';}
  if (sentiment >= -0.6) {return 'warning';}
  return 'error';
}
