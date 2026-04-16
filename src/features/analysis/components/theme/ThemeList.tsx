import {
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Typography,
} from '@mui/material';
import { Theme } from '@/features/analysis/components/theme/types';

interface ThemeListProps {
  themes: Theme[];
  selectedId?: string;
  onSelect: (theme: Theme | null) => void;
}

const ThemeList = ({ themes, selectedId, onSelect }: ThemeListProps) => {
  if (!themes.length) {
    return (
      <Typography variant="body2" color="text.secondary" align="center">
        No themes found
      </Typography>
    );
  }

  // Sort themes by occurrence significance
  const sortedThemes = [...themes].sort((a, b) => {
    const aSignificance = a.occurrences.reduce((sum, occ) => sum + occ.significance, 0);
    const bSignificance = b.occurrences.reduce((sum, occ) => sum + occ.significance, 0);
    return bSignificance - aSignificance;
  });

  return (
    <List sx={{ width: '100%', bgcolor: 'background.paper' }}>
      {sortedThemes.map(theme => {
        const totalSignificance = theme.occurrences.reduce(
          (sum, occ) => sum + occ.significance,
          0
        );
        const occurrenceCount = theme.occurrences.length;

        return (
          <ListItem key={theme.id} disablePadding>
            <ListItemButton
              selected={theme.id === selectedId}
              onClick={() => onSelect(theme)}
            >
              <ListItemText
                primary={theme.name}
                secondary={`${occurrenceCount} occurrences (Significance: ${totalSignificance.toFixed(1)})`}
                primaryTypographyProps={{
                  variant: 'subtitle1',
                  fontWeight: theme.id === selectedId ? 'bold' : 'normal',
                }}
                secondaryTypographyProps={{
                  variant: 'body2',
                  color: 'text.secondary',
                  noWrap: true,
                }}
              />
            </ListItemButton>
          </ListItem>
        );
      })}
    </List>
  );
};

export default ThemeList;
