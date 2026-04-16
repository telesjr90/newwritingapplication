import { useStyleMetrics } from '@/hooks/useStyleMetrics';
import {
  Box,
  Card,
  CircularProgress,
  Grid,
  LinearProgress,
  Tooltip,
  Typography,
} from '@mui/material';
import React from 'react';

interface StyleMetricsPanelProps {
  documentId: string;
  content: string;
}

interface MetricItemProps {
  label: string;
  value: number | string;
  description?: string;
  format?: 'number' | 'percentage' | 'decimal';
}

const MetricItem: React.FC<MetricItemProps> = ({
  label,
  value,
  description,
  format = 'number',
}) => {
  const formattedValue = React.useMemo(() => {
    if (typeof value === 'string') {
      return value;
    }
    switch (format) {
      case 'percentage':
        return `${(value * 100).toFixed(1)}%`;
      case 'decimal':
        return value.toFixed(2);
      default:
        return Math.round(value).toString();
    }
  }, [value, format]);

  return (
    <Box>
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="h6">{formattedValue}</Typography>
      {description && (
        <Typography variant="caption" color="text.secondary">
          {description}
        </Typography>
      )}
    </Box>
  );
};

export const StyleMetricsPanel: React.FC<StyleMetricsPanelProps> = ({ documentId, content }) => {
  const { metrics, isLoading, error } = useStyleMetrics({
    content,
    autoAnalyze: true,
  });

  if (error) {
    return (
      <Card sx={{ p: 2, m: 2 }}>
        <Typography color="error">Error analyzing style metrics: {error.message}</Typography>
      </Card>
    );
  }

  if (isLoading || !metrics) {
    return (
      <Box display="flex" justifyContent="center" p={4}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      {/* Basic Text Analysis */}
      <Card sx={{ p: 2, m: 2 }}>
        <Typography variant="h6" gutterBottom>
          Basic Text Analysis
        </Typography>
        <Grid container spacing={3}>
          <Grid item xs={12} sm={6} md={3}>
            <MetricItem label="Word Count" value={metrics.basicMetrics.wordCount} format="number" />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <MetricItem
              label="Sentence Count"
              value={metrics.basicMetrics.sentenceCount}
              format="number"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <MetricItem
              label="Average Words per Sentence"
              value={metrics.basicMetrics.averageWordsPerSentence}
              format="decimal"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <MetricItem
              label="Lexical Density"
              value={metrics.basicMetrics.lexicalDensity}
              format="percentage"
              description="Ratio of unique meaningful words"
            />
          </Grid>
        </Grid>
      </Card>

      {/* Stylometric Analysis */}
      <Card sx={{ p: 2, m: 2 }}>
        <Typography variant="h6" gutterBottom>
          Style Analysis
        </Typography>
        <Grid container spacing={3}>
          <Grid item xs={12} sm={6}>
            <Box mb={2}>
              <Typography variant="subtitle2">Sentence Variation</Typography>
              <Tooltip title="How well you mix different sentence lengths">
                <LinearProgress
                  variant="determinate"
                  value={metrics.stylometricMetrics.sentenceVariation * 100}
                  sx={{ height: 8, borderRadius: 4 }}
                />
              </Tooltip>
            </Box>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Box mb={2}>
              <Typography variant="subtitle2">Vocabulary Complexity</Typography>
              <Tooltip title="Diversity and sophistication of word choice">
                <LinearProgress
                  variant="determinate"
                  value={metrics.stylometricMetrics.vocabularyComplexity * 100}
                  sx={{ height: 8, borderRadius: 4 }}
                />
              </Tooltip>
            </Box>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Box mb={2}>
              <Typography variant="subtitle2">Function Word Ratio</Typography>
              <Tooltip title="Balance between functional and content words">
                <LinearProgress
                  variant="determinate"
                  value={metrics.stylometricMetrics.functionWordRatio * 100}
                  sx={{ height: 8, borderRadius: 4 }}
                />
              </Tooltip>
            </Box>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Box mb={2}>
              <Typography variant="subtitle2">Punctuation Density</Typography>
              <Tooltip title="Use of punctuation for rhythm and clarity">
                <LinearProgress
                  variant="determinate"
                  value={metrics.stylometricMetrics.punctuationDensity * 100}
                  sx={{ height: 8, borderRadius: 4 }}
                />
              </Tooltip>
            </Box>
          </Grid>
        </Grid>
      </Card>

      {/* Readability and Structure */}
      <Card sx={{ p: 2, m: 2 }}>
        <Typography variant="h6" gutterBottom>
          Readability and Structure
        </Typography>
        <Grid container spacing={3}>
          <Grid item xs={12} sm={6}>
            <MetricItem
              label="Flesch-Kincaid Score"
              value={metrics.basicMetrics.readabilityScores.fleschKincaid}
              format="decimal"
              description="Higher scores indicate easier readability"
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <MetricItem
              label="Subordination Index"
              value={metrics.basicMetrics.subordinationIndex}
              format="decimal"
              description="Measure of sentence complexity"
            />
          </Grid>
        </Grid>
        <Box mt={2}>
          <Typography variant="subtitle2" gutterBottom>
            Clause Analysis
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={4}>
              <MetricItem
                label="Simple"
                value={metrics.basicMetrics.clauseAnalysis.simpleCount}
                format="number"
              />
            </Grid>
            <Grid item xs={4}>
              <MetricItem
                label="Complex"
                value={metrics.basicMetrics.clauseAnalysis.complexCount}
                format="number"
              />
            </Grid>
            <Grid item xs={4}>
              <MetricItem
                label="Compound"
                value={metrics.basicMetrics.clauseAnalysis.compoundCount}
                format="number"
              />
            </Grid>
          </Grid>
        </Box>
      </Card>

      {/* Pacing Analysis */}
      <Card sx={{ p: 2, m: 2 }}>
        <Typography variant="h6" gutterBottom>
          Pacing Analysis
        </Typography>
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
              <Box sx={{ flex: 1 }}>
                <Box sx={{ display: 'flex', mb: 1 }}>
                  <Box
                    sx={{ flex: metrics.pacing.fastPaced, bgcolor: 'success.main', height: 20 }}
                  />
                  <Box
                    sx={{ flex: metrics.pacing.mediumPaced, bgcolor: 'info.main', height: 20 }}
                  />
                  <Box
                    sx={{ flex: metrics.pacing.slowPaced, bgcolor: 'warning.main', height: 20 }}
                  />
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="caption">
                    Fast-paced ({(metrics.pacing.fastPaced * 100).toFixed(1)}%)
                  </Typography>
                  <Typography variant="caption">
                    Medium-paced ({(metrics.pacing.mediumPaced * 100).toFixed(1)}%)
                  </Typography>
                  <Typography variant="caption">
                    Slow-paced ({(metrics.pacing.slowPaced * 100).toFixed(1)}%)
                  </Typography>
                </Box>
              </Box>
            </Box>
          </Grid>
        </Grid>
      </Card>
    </Box>
  );
};
