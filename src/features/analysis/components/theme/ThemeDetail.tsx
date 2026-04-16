import { Box, Chip, Grid, Typography } from '@mui/material';
import { Theme, ThemeOccurrence } from '@/features/analysis/components/theme/types';

interface ThemeDetailProps {
  theme: Theme;
  occurrences: ThemeOccurrence[];
}

const ThemeDetail = ({ theme, occurrences }: ThemeDetailProps) => {
  // Calculate theme statistics
  const totalStrength = occurrences.reduce((sum, occ) => sum + occ.strength, 0);
  const averageStrength = totalStrength / occurrences.length || 0;
  const firstOccurrence = occurrences[0]?.chapter || 0;
  const lastOccurrence = occurrences[occurrences.length - 1]?.chapter || 0;

  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        {theme.name}
      </Typography>

      <Grid container spacing={3}>
        {/* Theme Statistics */}
        <Grid item xs={12} md={6}>
          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle1" gutterBottom>
              Statistics
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  Total Occurrences
                </Typography>
                <Typography variant="h6">{occurrences.length}</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  Average Strength
                </Typography>
                <Typography variant="h6">
                  {averageStrength.toFixed(2)}
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  First Appearance
                </Typography>
                <Typography variant="h6">Chapter {firstOccurrence}</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  Last Appearance
                </Typography>
                <Typography variant="h6">Chapter {lastOccurrence}</Typography>
              </Grid>
            </Grid>
          </Box>
        </Grid>

        {/* Theme Description */}
        <Grid item xs={12} md={6}>
          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle1" gutterBottom>
              Description
            </Typography>
            <Typography variant="body1" color="text.secondary">
              {theme.description}
            </Typography>
          </Box>
        </Grid>

        {/* Related Elements */}
        <Grid item xs={12}>
          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle1" gutterBottom>
              Related Elements
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              {theme.relatedElements?.map((element, index) => (
                <Chip
                  key={index}
                  label={element}
                  variant="outlined"
                  size="small"
                />
              ))}
            </Box>
          </Box>
        </Grid>

        {/* Recent Occurrences */}
        <Grid item xs={12}>
          <Typography variant="subtitle1" gutterBottom>
            Recent Occurrences
          </Typography>
          <Box>
            {occurrences.slice(-3).map((occurrence, index) => (
              <Box
                key={index}
                sx={{
                  mb: 2,
                  p: 2,
                  bgcolor: 'background.default',
                  borderRadius: 1,
                }}
              >
                <Typography variant="subtitle2" gutterBottom>
                  Chapter {occurrence.chapter}
                  <Typography
                    component="span"
                    variant="body2"
                    color="text.secondary"
                    sx={{ ml: 1 }}
                  >
                    (Strength: {occurrence.strength.toFixed(2)})
                  </Typography>
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {occurrence.context}
                </Typography>
              </Box>
            ))}
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
};

export default ThemeDetail;
