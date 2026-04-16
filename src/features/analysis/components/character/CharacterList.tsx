import {
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Typography,
} from '@mui/material';
import { Character } from '@/features/analysis/components/character/types';

interface CharacterListProps {
  characters: Character[];
  selectedId: string | undefined;
  onSelect: (character: Character) => void;
}

const CharacterList = ({
  characters,
  selectedId,
  onSelect,
}: CharacterListProps) => {
  if (!characters.length) {
    return (
      <Typography variant="body2" color="text.secondary" align="center">
        No characters found
      </Typography>
    );
  }

  return (
    <List sx={{ width: '100%', bgcolor: 'background.paper' }}>
      {characters.map(character => (
        <ListItem key={character.id} disablePadding>
          <ListItemButton
            selected={character.id === selectedId}
            onClick={() => onSelect(character)}
          >
            <ListItemText
              primary={character.name}
              secondary={character.role}
              primaryTypographyProps={{
                variant: 'subtitle1',
                fontWeight: character.id === selectedId ? 'bold' : 'normal',
              }}
              secondaryTypographyProps={{
                variant: 'body2',
                color: 'text.secondary',
              }}
            />
          </ListItemButton>
        </ListItem>
      ))}
    </List>
  );
};

export default CharacterList;
