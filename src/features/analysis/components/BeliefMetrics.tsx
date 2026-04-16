import { Box, Card, LinearProgress, Stack, Typography } from '@mui/material';
import React from 'react';

interface BeliefMetricsProps {
  metrics: {
    coherence: number;
    stability: number;
    impact: number;
    evidence: number;
    confidence: number;
  };
  className?: string;
}

export const BeliefMetrics: React.FC<BeliefMetricsProps> = ({
  metrics,
  className,
}) => {
  return (
    <Card className={className} sx={{ p: 3 }}>
      <Stack spacing={3}>
        <Box>
          <Typography variant="subtitle2" gutterBottom>
            Coherence
          </Typography>
          <LinearProgress
            variant="determinate"
            value={metrics.coherence * 100}
            color="primary"
            sx={{ height: 8, borderRadius: 4 }}
          />
        </Box>

        <Box>
          <Typography variant="subtitle2" gutterBottom>
            Stability
          </Typography>
          <LinearProgress
            variant="determinate"
            value={metrics.stability * 100}
            color="primary"
            sx={{ height: 8, borderRadius: 4 }}
          />
        </Box>

        <Box>
          <Typography variant="subtitle2" gutterBottom>
            Impact
          </Typography>
          <LinearProgress
            variant="determinate"
            value={metrics.impact * 100}
            color="primary"
            sx={{ height: 8, borderRadius: 4 }}
          />
        </Box>

        <Box>
          <Typography variant="subtitle2" gutterBottom>
            Evidence
          </Typography>
          <LinearProgress
            variant="determinate"
            value={metrics.evidence * 100}
            color="primary"
            sx={{ height: 8, borderRadius: 4 }}
          />
        </Box>

        <Box>
          <Typography variant="subtitle2" gutterBottom>
            Confidence
          </Typography>
          <LinearProgress
            variant="determinate"
            value={metrics.confidence * 100}
            color="primary"
            sx={{ height: 8, borderRadius: 4 }}
          />
        </Box>
      </Stack>
    </Card>
  );
};
