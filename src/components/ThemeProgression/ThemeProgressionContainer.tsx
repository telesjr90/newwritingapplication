import {
  Box,
  Checkbox,
  Divider,
  FormControl,
  FormControlLabel,
  FormGroup,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Typography,
} from '@mui/material';
import React, { useCallback, useMemo, useState } from 'react';
import type { ThemeProgressionData } from 'src/types/analysis';
import { ThemeProgressionVisualization } from './ThemeProgressionVisualization';

interface ThemeProgressionContainerProps {
  data: ThemeProgressionData;
  onThemeSelect?: (chapterId: string, theme: string) => void;
}

type ViewMode = 'absolute' | 'relative' | 'cumulative';

export const ThemeProgressionContainer: React.FC<ThemeProgressionContainerProps> = ({
  data,
  onThemeSelect,
}) => {
  const [selectedThemes, setSelectedThemes] = useState<Set<string>>(new Set(data.themes));
  const [viewMode, setViewMode] = useState<ViewMode>('absolute');
  const [smoothing, setSmoothing] = useState(false);

  // Process data based on view mode and selected themes
  const processedData = useMemo(() => {
    const filteredThemes = Array.from(selectedThemes);
    let processedOccurrences = data.occurrences.map(occurrence => {
      const filteredThemes = Object.entries(occurrence.themes)
        .filter(([theme]) => selectedThemes.has(theme))
        .reduce((acc, [theme, value]) => {
          acc[theme] = value;
          return acc;
        }, {} as { [key: string]: number });

      return {
        ...occurrence,
        themes: filteredThemes,
      };
    });

    // Apply data transformations based on view mode
    if (viewMode === 'relative') {
      processedOccurrences = processedOccurrences.map(occurrence => {
        const total = Object.values(occurrence.themes).reduce((sum, val) => sum + val, 0);
        const relativeThemes = Object.entries(occurrence.themes).reduce((acc, [theme, value]) => {
          acc[theme] = total > 0 ? value / total : 0;
          return acc;
        }, {} as { [key: string]: number });
        return { ...occurrence, themes: relativeThemes };
      });
    } else if (viewMode === 'cumulative') {
      const cumulativeValues: { [key: string]: number } = {};
      processedOccurrences = processedOccurrences.map(occurrence => {
        const cumulativeThemes = Object.entries(occurrence.themes).reduce((acc, [theme, value]) => {
          cumulativeValues[theme] = (cumulativeValues[theme] || 0) + value;
          acc[theme] = cumulativeValues[theme];
          return acc;
        }, {} as { [key: string]: number });
        return { ...occurrence, themes: cumulativeThemes };
      });
    }

    // Apply smoothing if enabled
    if (smoothing) {
      const windowSize = 3;
      processedOccurrences = processedOccurrences.map((occurrence, index) => {
        const start = Math.max(0, index - Math.floor(windowSize / 2));
        const end = Math.min(processedOccurrences.length, index + Math.floor(windowSize / 2) + 1);
        const window = processedOccurrences.slice(start, end);

        const smoothedThemes = Object.keys(occurrence.themes).reduce((acc, theme) => {
          const values = window.map(w => w.themes[theme]);
          acc[theme] = values.reduce((sum, val) => sum + val, 0) / values.length;
          return acc;
        }, {} as { [key: string]: number });

        return { ...occurrence, themes: smoothedThemes };
      });
    }

    return {
      occurrences: processedOccurrences,
      themes: filteredThemes,
    };
  }, [data, selectedThemes, viewMode, smoothing]);

  // Handle theme selection
  const handleThemeToggle = useCallback((theme: string) => {
    setSelectedThemes(prev => {
      const newSet = new Set(prev);
      if (newSet.has(theme)) {
        newSet.delete(theme);
      } else {
        newSet.add(theme);
      }
      return newSet;
    });
  }, []);

  return (
    <Box sx={{ display: 'flex', gap: 2, height: '100%' }}>
      <Paper elevation={3} sx={{ p: 2, minWidth: 250 }}>
        <Stack spacing={3}>
          <Typography variant="h6">Theme Controls</Typography>

          <FormControl fullWidth>
            <InputLabel>View Mode</InputLabel>
            <Select
              value={viewMode}
              label="View Mode"
              onChange={e => setViewMode(e.target.value as ViewMode)}
            >
              <MenuItem value="absolute">Absolute Values</MenuItem>
              <MenuItem value="relative">Relative Values</MenuItem>
              <MenuItem value="cumulative">Cumulative Values</MenuItem>
            </Select>
          </FormControl>

          <FormControlLabel
            control={
              <Checkbox checked={smoothing} onChange={e => setSmoothing(e.target.checked)} />
            }
            label="Enable Smoothing"
          />

          <Divider />

          <Typography variant="subtitle2">Themes</Typography>
          <FormGroup>
            {data.themes.map(theme => (
              <FormControlLabel
                key={theme}
                control={
                  <Checkbox
                    checked={selectedThemes.has(theme)}
                    onChange={() => handleThemeToggle(theme)}
                  />
                }
                label={theme}
              />
            ))}
          </FormGroup>

          <Typography variant="body2" color="text.secondary">
            Selected Themes: {selectedThemes.size}
          </Typography>
        </Stack>
      </Paper>

      <Box sx={{ flexGrow: 1, height: '100%' }}>
        <ThemeProgressionVisualization data={processedData} onPointClick={onThemeSelect} />
      </Box>
    </Box>
  );
};
