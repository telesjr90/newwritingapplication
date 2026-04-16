import {
    Box,
    Chip,
    List,
    ListItem,
    ListItemText,
    Paper,
    Typography,
} from '@mui/material';
import React from 'react';
import { Character } from '@/features/analysis/components/Lists/types/analysis';
import styles from 'CharacterList.module.scss';

interface CharacterListProps {
  characters: Character[];
}

export const CharacterList: React.FC<CharacterListProps> = ({ characters }) => {
  return (
    <Paper className={styles.container}>
      <Typography variant="h6" component="h2" className={styles.title}>
        Characters
      </Typography>
      <List className={styles.list}>
        {characters.map((character) => (
          <ListItem key={character.name} className={styles.listItem}>
            <Box className={styles.characterInfo}>
              <ListItemText
                primary={character.name}
                secondary={`${character.mentions} mentions`}
              />
              <Box className={styles.traits}>
                {character.traits.map((trait, index) => (
                  <Chip
                    key={index}
                    label={trait}
                    size="small"
                    className={styles.trait}
                  />
                ))}
              </Box>
              {character.relationships.length > 0 && (
                <Box className={styles.relationships}>
                  <Typography variant="caption" color="textSecondary">
                    Relationships:
                  </Typography>
                  {character.relationships.map((rel, index) => (
                    <Chip
                      key={index}
                      label={`${rel.character} (${rel.type})`}
                      size="small"
                      variant="outlined"
                      className={styles.relationship}
                    />
                  ))}
                </Box>
              )}
            </Box>
          </ListItem>
        ))}
      </List>
    </Paper>
  );
};
