import { Box, LinearProgress, Paper, Tooltip, Typography } from '@mui/material';
import React from 'react';
import { useRecoilValue } from 'recoil';
import { LoadingStates } from '@/components/shared/LoadingStates';
import { analysisProgressState, analysisStatusState } from '@/features/analysis/components/store/analysis/analysisAtoms';

interface ProgressStage {
  label: string;
  description: string;
  status: 'pending' | 'in-progress' | 'completed' | 'error';
}

export const ProgressIndicator: React.FC = () => {
  const progress = useRecoilValue(analysisProgressState);
  const status = useRecoilValue(analysisStatusState);

  if (!progress) {
    return <LoadingStates type="skeleton" height={100} />;
  }

  const stages: ProgressStage[] = [
    {
      label: 'Initialization',
      description: 'Setting up NLP services',
      status: progress.stage >= 1 ? 'completed' : progress.stage === 0 ? 'in-progress' : 'pending'
    },
    {
      label: 'Analysis',
      description: 'Processing text with NLP models',
      status: progress.stage >= 2 ? 'completed' : progress.stage === 1 ? 'in-progress' : 'pending'
    },
    {
      label: 'Validation',
      description: 'Validating analysis results',
      status: progress.stage >= 3 ? 'completed' : progress.stage === 2 ? 'in-progress' : 'pending'
    },
    {
      label: 'Completion',
      description: 'Finalizing results',
      status: progress.stage >= 4 ? 'completed' : progress.stage === 3 ? 'in-progress' : 'pending'
    }
  ];

  const getStatusColor = (status: ProgressStage['status']) => {
    switch (status) {
      case 'completed':
        return 'success.main';
      case 'in-progress':
        return 'primary.main';
      case 'error':
        return 'error.main';
      default:
        return 'text.disabled';
    }
  };

  return (
    <Paper elevation={0} className="p-4">
      <Box display="flex" flexDirection="column" gap={2}>
        <Typography variant="h6" color="text.primary" gutterBottom>
          Analysis Progress
        </Typography>

        <LinearProgress
          variant="determinate"
          value={Math.min((progress.stage / (stages.length - 1)) * 100, 100)}
          className="mb-4"
        />

        <Box display="flex" justifyContent="space-between">
          {stages.map((stage, index) => (
            <Tooltip key={stage.label} title={stage.description} arrow placement="top">
              <Box
                display="flex"
                flexDirection="column"
                alignItems="center"
                sx={{ opacity: stage.status === 'pending' ? 0.5 : 1 }}
              >
                <Box
                  width={10}
                  height={10}
                  borderRadius="50%"
                  bgcolor={getStatusColor(stage.status)}
                  mb={1}
                />
                <Typography
                  variant="caption"
                  color={stage.status === 'in-progress' ? 'primary' : 'text.secondary'}
                  align="center"
                >
                  {stage.label}
                </Typography>
              </Box>
            </Tooltip>
          ))}
        </Box>

        {status.error && (
          <Typography color="error" variant="body2" className="mt-2">
            {status.error}
          </Typography>
        )}
      </Box>
    </Paper>
  );
};
