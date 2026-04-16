import { Alert, Box, Card, CardContent, Skeleton, Snackbar, Typography } from '@mui/material';
import React, { useState } from 'react';

export interface VisualizationData {
  id: string;
  data: unknown;
  metadata?: Record<string, unknown>;
}

export interface VisualizationProps {
  data: VisualizationData;
  type: 'character-network' | 'story-structure' | 'theme-evolution';
  title: string;
  description?: string;
  isLoading?: boolean;
  error?: string;
  children?: React.ReactNode;
}

export const Visualization: React.FC<VisualizationProps> = ({
  data,
  type,
  title,
  description,
  isLoading = false,
  error,
  children,
}) => {
  const [isErrorVisible, setIsErrorVisible] = useState(!!error);

  const handleCloseError = () => {
    setIsErrorVisible(false);
  };

  return (
    <>
      <Card
        role="region"
        aria-label={`${title} visualization`}
        sx={{
          minHeight: 200,
          transition: 'all 0.3s ease-in-out',
          '&:hover': {
            boxShadow: 3
          }
        }}
      >
        <CardContent>
          {isLoading ? (
            <>
              <Skeleton variant="text" width="60%" height={32} />
              <Skeleton variant="text" width="80%" height={24} />
              <Box sx={{ mt: 2 }}>
                <Skeleton variant="rectangular" height={200} />
              </Box>
            </>
          ) : (
            <>
              <Typography variant="h6" component="h2">{title}</Typography>
              {description && (
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mb: 2 }}
                >
                  {description}
                </Typography>
              )}
              <Box
                sx={{ mt: 2 }}
                data-testid={`visualization-${type}`}
                role="img"
                aria-label={`${type} visualization for ${title}`}
              >
                {children}
              </Box>
            </>
          )}
        </CardContent>
      </Card>

      <Snackbar
        open={isErrorVisible}
        autoHideDuration={6000}
        onClose={handleCloseError}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={handleCloseError}
          severity="error"
          sx={{ width: '100%' }}
        >
          {error}
        </Alert>
      </Snackbar>
    </>
  );
};

export default Visualization;
