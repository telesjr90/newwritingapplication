import {
  Box,
  Card,
  CardContent,
  Chip,
  Grid,
  LinearProgress,
  Typography,
} from '@mui/material';
import React from 'react';
import { NarrativeAnalysisResult, PlotPoint } from '@/features/analysis/components/narrative/types/narrative';
import PlotChart from '@/features/analysis/components/narrative/components/PlotChart';
import { transformPlotPoints } from '@/features/analysis/components/narrative/utils/chartUtils';

/**
 * Props for the StructureAnalysis component
 * @interface StructureAnalysisProps
 * @property {NarrativeAnalysisResult} data - The narrative analysis data containing plot points and metrics
 * @property {PlotPoint | null} selectedPoint - The currently selected plot point, if any
 * @property {(point: PlotPoint) => void} onSelectPoint - Callback function when a plot point is selected
 * @property {boolean} [isLoading] - Whether the component is in a loading state
 * @property {string} [error] - Error message to display if there's an error
 */
interface StructureAnalysisProps {
  data: NarrativeAnalysisResult;
  selectedPoint: PlotPoint | null;
  onSelectPoint: (point: PlotPoint) => void;
  isLoading?: boolean;
  error?: string;
}

/**
 * StructureAnalysis component displays a visual analysis of a story's narrative structure
 * including plot points distribution, structure metrics, and detailed plot point information.
 *
 * Features:
 * - Interactive bar chart showing plot points across chapters
 * - Structure metrics visualization (coherence, complexity, consistency)
 * - Detailed view of selected plot points with associated characters and themes
 * - Accessible keyboard navigation and screen reader support
 *
 * @component
 * @example
 * ```tsx
 * <StructureAnalysis
 *   data={narrativeData}
 *   selectedPoint={selectedPlotPoint}
 *   onSelectPoint={handlePlotPointSelect}
 * />
 * ```
 */
const StructureAnalysis: React.FC<StructureAnalysisProps> = ({
  data,
  selectedPoint,
  onSelectPoint,
  isLoading = false,
  error,
}) => {
  // Transform plot points for visualization
  const chartData = transformPlotPoints(data.plotPoints);

  // Calculate structure metrics
  const structureMetrics = {
    coherence: data.metrics.coherence,
    complexity: data.metrics.complexity,
    consistency: data.metrics.consistency,
  };

  if (isLoading) {
    return (
      <Box p={2} data-testid="structure-analysis-loading">
        <Typography>Loading plot points...</Typography>
        <LinearProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box p={2} data-testid="structure-analysis-error" role="alert">
        <Typography color="error">{error}</Typography>
      </Box>
    );
  }

  return (
    <Box p={2} data-testid="structure-analysis">
      <Typography variant="h6" gutterBottom>
        Narrative Structure
      </Typography>

      <Grid container spacing={3}>
        {/* Structure Metrics */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="subtitle1" gutterBottom>
                Structure Metrics
              </Typography>
              <Grid container spacing={2}>
                {Object.entries(structureMetrics).map(([key, value]) => (
                  <Grid item xs={4} key={key}>
                    <Typography variant="body2" color="text.secondary">
                      {key.charAt(0).toUpperCase() + key.slice(1)}
                    </Typography>
                    <LinearProgress
                      variant="determinate"
                      value={value * 100}
                      sx={{ mt: 1, mb: 0.5 }}
                      aria-label={`${key} metric`}
                      aria-valuenow={value * 100}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    />
                    <Typography variant="body2">
                      {Math.round(value * 100)}%
                    </Typography>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Plot Structure Visualization */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="subtitle1" gutterBottom>
                Plot Points Distribution
              </Typography>
              {data.plotPoints.length === 0 ? (
                <Typography>No plot points available</Typography>
              ) : (
                <PlotChart
                  data={chartData}
                  onSelectPoint={onSelectPoint}
                  plotPoints={data.plotPoints}
                />
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Selected Point Details */}
        {selectedPoint && (
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="subtitle1" gutterBottom>
                  Selected Plot Point
                </Typography>
                <Box>
                  <Typography variant="body1">
                    {selectedPoint.description}
                  </Typography>
                  <Box sx={{ mt: 1 }}>
                    <Chip
                      label={selectedPoint.type.replace('_', ' ')}
                      size="small"
                      sx={{ mr: 1 }}
                    />
                    <Chip
                      label={`Chapter ${selectedPoint.chapter}`}
                      size="small"
                      sx={{ mr: 1 }}
                    />
                    <Chip
                      label={`Significance: ${Math.round(
                        selectedPoint.significance * 100
                      )}%`}
                      size="small"
                    />
                  </Box>
                  {selectedPoint.characters.length > 0 && (
                    <Box sx={{ mt: 2 }}>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        gutterBottom
                      >
                        Characters Involved
                      </Typography>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                        {selectedPoint.characters.map(char => (
                          <Chip
                            key={char}
                            label={char}
                            size="small"
                            variant="outlined"
                          />
                        ))}
                      </Box>
                    </Box>
                  )}
                  {selectedPoint.themes.length > 0 && (
                    <Box sx={{ mt: 2 }}>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        gutterBottom
                      >
                        Themes Present
                      </Typography>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                        {selectedPoint.themes.map(theme => (
                          <Chip
                            key={theme}
                            label={theme}
                            size="small"
                            variant="outlined"
                            color="secondary"
                          />
                        ))}
                      </Box>
                    </Box>
                  )}
                </Box>
              </CardContent>
            </Card>
          </Grid>
        )}
      </Grid>
    </Box>
  );
};

export default StructureAnalysis;
