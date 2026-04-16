import React from 'react';
import { Box, Typography, Grid, Switch, FormControlLabel } from '@mui/material';
import { styled } from '@mui/material/styles';
import { Select, SelectOption } from '@/features/analysis/components/common/Select';
import Button from '@/features/analysis/components/common/Button';

export interface AnalysisConfig {
  analysisType: string;
  includeStyleMetrics: boolean;
  includeReadability: boolean;
  includeToneAnalysis: boolean;
  includePacing: boolean;
  includeGenreClassification: boolean;
  includeWritingStyle: boolean;
}

interface AnalysisFormProps {
  config: AnalysisConfig;
  onConfigChange: (config: AnalysisConfig) => void;
  onSubmit: () => void;
  isSubmitting?: boolean;
}

const StyledForm = styled('form')(({ theme }) => ({
  padding: theme.spacing(3),
  backgroundColor: theme.palette.background.paper,
  borderRadius: theme.shape.borderRadius,
  boxShadow: theme.shadows[1]
}));

const analysisTypeOptions: SelectOption[] = [
  { value: 'quick', label: 'Quick Analysis' },
  { value: 'detailed', label: 'Detailed Analysis' },
  { value: 'comprehensive', label: 'Comprehensive Analysis' }
];

export const AnalysisForm: React.FC<AnalysisFormProps> = ({
  config,
  onConfigChange,
  onSubmit,
  isSubmitting = false
}) => {
  const handleChange = (field: keyof AnalysisConfig) => (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    onConfigChange({
      ...config,
      [field]: event.target.checked
    });
  };

  const handleAnalysisTypeChange = (
    event: React.ChangeEvent<{ value: unknown }>
  ) => {
    onConfigChange({
      ...config,
      analysisType: event.target.value as string
    });
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    onSubmit();
  };

  return (
    <StyledForm onSubmit={handleSubmit}>
      <Typography variant="h6" gutterBottom>
        Analysis Configuration
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Select
            label="Analysis Type"
            options={analysisTypeOptions}
            value={config.analysisType}
            onChange={handleAnalysisTypeChange}
            fullWidth
          />
        </Grid>

        <Grid item xs={12}>
          <Typography variant="subtitle2" gutterBottom>
            Include in Analysis
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <FormControlLabel
              control={
                <Switch
                  checked={config.includeStyleMetrics}
                  onChange={handleChange('includeStyleMetrics')}
                />
              }
              label="Style Metrics"
            />
            <FormControlLabel
              control={
                <Switch
                  checked={config.includeReadability}
                  onChange={handleChange('includeReadability')}
                />
              }
              label="Readability Analysis"
            />
            <FormControlLabel
              control={
                <Switch
                  checked={config.includeToneAnalysis}
                  onChange={handleChange('includeToneAnalysis')}
                />
              }
              label="Tone Analysis"
            />
            <FormControlLabel
              control={
                <Switch
                  checked={config.includePacing}
                  onChange={handleChange('includePacing')}
                />
              }
              label="Pacing Analysis"
            />
            <FormControlLabel
              control={
                <Switch
                  checked={config.includeGenreClassification}
                  onChange={handleChange('includeGenreClassification')}
                />
              }
              label="Genre Classification"
            />
            <FormControlLabel
              control={
                <Switch
                  checked={config.includeWritingStyle}
                  onChange={handleChange('includeWritingStyle')}
                />
              }
              label="Writing Style Analysis"
            />
          </Box>
        </Grid>

        <Grid item xs={12}>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button
              type="submit"
              variant="primary"
              loading={isSubmitting}
              disabled={isSubmitting}
            >
              Run Analysis
            </Button>
          </Box>
        </Grid>
      </Grid>
    </StyledForm>
  );
}; 
