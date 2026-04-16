import {
  Box,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Typography,
} from '@mui/material';
import { Motif } from '@/features/analysis/components/theme/types';

interface MotifAnalysisProps {
  motifs: Motif[];
  frequency: { name: string; count: number }[];
  selectedMotif: Motif | null;
  onSelectMotif: (motif: Motif | null) => void;
}

const MotifAnalysis = ({
  motifs,
  frequency,
  selectedMotif,
  onSelectMotif,
}: MotifAnalysisProps) => {
  if (!motifs.length) {
    return (
      <Typography variant="body2" color="text.secondary" align="center">
        No motifs found
      </Typography>
    );
  }

  return (
    <Box>
      {/* Motif List */}
      <List sx={{ width: '100%', bgcolor: 'background.paper' }}>
        {frequency.map(({ name, count }) => {
          const motif = motifs.find(m => m.name === name);
          if (!motif) {return null;}

          return (
            <ListItem key={motif.id} disablePadding>
              <ListItemButton
                selected={motif.id === selectedMotif?.id}
                onClick={() => onSelectMotif(motif)}
              >
                <ListItemText
                  primary={motif.name}
                  secondary={`${count} occurrences`}
                  primaryTypographyProps={{
                    variant: 'subtitle2',
                    fontWeight:
                      motif.id === selectedMotif?.id ? 'bold' : 'normal',
                  }}
                />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>

      {/* Selected Motif Details */}
      {selectedMotif && (
        <Box sx={{ mt: 3 }}>
          <Typography variant="subtitle1" gutterBottom>
            {selectedMotif.name}
          </Typography>
          <Typography variant="body2" color="text.secondary" paragraph>
            {selectedMotif.description}
          </Typography>

          {/* Example Contexts */}
          <Typography variant="subtitle2" gutterBottom>
            Example Contexts
          </Typography>
          <List>
            {selectedMotif.examples?.slice(0, 3).map((example, index) => (
              <ListItem key={index}>
                <ListItemText
                  secondary={example}
                  secondaryTypographyProps={{
                    variant: 'body2',
                    color: 'text.secondary',
                  }}
                />
              </ListItem>
            ))}
          </List>

          {/* Related Themes */}
          {selectedMotif.relatedThemes?.length > 0 && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="subtitle2" gutterBottom>
                Related Themes
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {selectedMotif.relatedThemes.map((theme, index) => (
                  <Typography
                    key={index}
                    variant="body2"
                    color="text.secondary"
                    sx={{
                      '&:not(:last-child)::after': {
                        content: '", "',
                      },
                    }}
                  >
                    {theme}
                  </Typography>
                ))}
              </Box>
            </Box>
          )}
        </Box>
      )}
    </Box>
  );
};

export default MotifAnalysis;
