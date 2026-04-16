import {
  Box,
  Button,
  FormControl,
  Grid,
  MenuItem,
  Select,
  styled,
  Typography,
} from '@mui/material';
import React from 'react';
import type { AnalysisConfig } from 'src/types/analysis';

interface StyledFormProps {
  config: AnalysisConfig;
  onConfigChange: (config: AnalysisConfig) => void;
  onSubmit: () => void;
  isSubmitting?: boolean;
}

const FormContainer = styled(Box)(({ theme }) => ({
  padding: theme.spacing(3),
  backgroundColor: theme.palette.background.paper,
  borderRadius: theme.shape.borderRadius,
  boxShadow: theme.shadows[1],
}));

const FormSection = styled(Box)(({ theme }) => ({
  marginBottom: theme.spacing(3),
}));

export const StyledForm: React.FC<StyledFormProps> = ({
  config,
  onConfigChange,
  onSubmit,
  isSubmitting = false,
}) => {
  const handleChange =
    (field: keyof AnalysisConfig) =>
    (event: React.ChangeEvent<HTMLInputElement | { value: unknown }>) => {
      onConfigChange({
        ...config,
        [field]: event.target.value,
      });
    };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    onSubmit();
  };

  return (
    <FormContainer component="form" onSubmit={handleSubmit}>
      <FormSection>
        <Typography variant="h6" gutterBottom>
          Analysis Configuration
        </Typography>

        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <FormControl fullWidth>
              <Typography variant="subtitle2" gutterBottom>
                Analysis Depth
              </Typography>
              <Select value={config.depth} onChange={handleChange('depth')} disabled={isSubmitting}>
                <MenuItem value="quick">Quick Analysis</MenuItem>
                <MenuItem value="standard">Standard Analysis</MenuItem>
                <MenuItem value="deep">Deep Analysis</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} md={6}>
            <FormControl fullWidth>
              <Typography variant="subtitle2" gutterBottom>
                Focus Areas
              </Typography>
              <Select
                multiple
                value={config.focusAreas}
                onChange={handleChange('focusAreas')}
                disabled={isSubmitting}
              >
                <MenuItem value="characters">Characters</MenuItem>
                <MenuItem value="themes">Themes</MenuItem>
                <MenuItem value="plot">Plot Structure</MenuItem>
                <MenuItem value="style">Writing Style</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12}>
            <FormControl fullWidth>
              <Typography variant="subtitle2" gutterBottom>
                Analysis Priority
              </Typography>
              <Select
                value={config.priority}
                onChange={handleChange('priority')}
                disabled={isSubmitting}
              >
                <MenuItem value="speed">Speed</MenuItem>
                <MenuItem value="balanced">Balanced</MenuItem>
                <MenuItem value="accuracy">Accuracy</MenuItem>
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </FormSection>

      <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
        <Button type="submit" variant="contained" color="primary" disabled={isSubmitting}>
          {isSubmitting ? 'Analyzing...' : 'Start Analysis'}
        </Button>
      </Box>
    </FormContainer>
  );
};
