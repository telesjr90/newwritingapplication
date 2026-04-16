import { Box, Card, CardContent, Grid, Typography } from '@mui/material';
import { useThemeAnalysis } from '@/features/analysis/components/theme/hooks/useThemeAnalysis';
import { ThemeAnalysisResult } from '@/features/analysis/components/theme/types';
import { MotifList } from '@/features/analysis/components/theme/MotifList';
import { SymbolList } from '@/features/analysis/components/theme/SymbolList';
import { ThemeDetails } from '@/features/analysis/components/theme/ThemeDetails';
import { ThemeDistribution } from '@/features/analysis/components/theme/ThemeDistribution';
import { ThemeList } from '@/features/analysis/components/theme/ThemeList';
import { ThemeNetwork } from '@/features/analysis/components/theme/ThemeNetwork';

interface ThemeAnalysisProps {
  data: ThemeAnalysisResult;
}

export const ThemeAnalysis = ({ data }: ThemeAnalysisProps) => {
  const {
    themes,
    motifs,
    symbols,
    selectedTheme,
    setSelectedTheme,
    relatedThemes,
    isLoading,
    error,
    updateThemeAttribute,
  } = useThemeAnalysis({
    initialData: data,
  });

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" p={4}>
        <Typography>Loading theme analysis...</Typography>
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
        {/* Theme List */}
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Themes
              </Typography>
              <ThemeList
                themes={themes}
                selectedTheme={selectedTheme}
                onSelect={setSelectedTheme}
              />
            </CardContent>
          </Card>
        </Grid>

        {/* Theme Details */}
        <Grid item xs={12} md={5}>
          <Card>
            <CardContent>
              {selectedTheme ? (
                <ThemeDetails
                  theme={selectedTheme}
                  onAttributeUpdate={updateThemeAttribute}
                />
              ) : (
                <Typography>Select a theme to view details</Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Theme Network */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Theme Network
              </Typography>
              <ThemeNetwork
                themes={themes}
                selectedTheme={selectedTheme}
                relatedThemes={relatedThemes}
                onSelect={setSelectedTheme}
              />
            </CardContent>
          </Card>
        </Grid>

        {/* Theme Distribution */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Theme Distribution
              </Typography>
              <ThemeDistribution
                themes={themes}
                selectedTheme={selectedTheme}
              />
            </CardContent>
          </Card>
        </Grid>

        {/* Motifs and Symbols */}
        <Grid item xs={12} md={4}>
          <Grid container spacing={3}>
            {/* Motifs */}
            <Grid item xs={12}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Motifs
                  </Typography>
                  <MotifList motifs={motifs} />
                </CardContent>
              </Card>
            </Grid>

            {/* Symbols */}
            <Grid item xs={12}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Symbols
                  </Typography>
                  <SymbolList symbols={symbols} />
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Grid>
      </Grid>
    </Box>
  );
};
