import { Box, Button, Card, CardContent, Typography } from '@mui/material';
import React, { useCallback, useMemo, useState } from 'react';

export interface DataPoint {
  id: string;
  value: number;
  label: string;
}

export interface MemoizedComponentProps {
  data: DataPoint[];
  onDataPointSelect?: (point: DataPoint) => void;
  title?: string;
}

export const MemoizedComponent: React.FC<MemoizedComponentProps> = ({
  data,
  onDataPointSelect,
  title = 'Performance Optimized View',
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Memoize expensive calculations
  const statistics = useMemo(() => {
    console.log('Calculating statistics...'); // For demonstration
    return {
      total: data.reduce((sum, point) => sum + point.value, 0),
      average: data.reduce((sum, point) => sum + point.value, 0) / data.length,
      max: Math.max(...data.map(point => point.value)),
      min: Math.min(...data.map(point => point.value)),
    };
  }, [data]); // Only recalculate when data changes

  // Memoize event handlers
  const handleSelect = useCallback((point: DataPoint) => {
    setSelectedId(point.id);
    onDataPointSelect?.(point);
  }, [onDataPointSelect]);

  // Memoize sorted data
  const sortedData = useMemo(() =>
    [...data].sort((a, b) => b.value - a.value),
    [data]
  );

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          {title}
        </Typography>

        <Box sx={{ mb: 2 }}>
          <Typography variant="subtitle2">Statistics (Memoized):</Typography>
          <Typography variant="body2">Total: {statistics.total}</Typography>
          <Typography variant="body2">Average: {statistics.average.toFixed(2)}</Typography>
          <Typography variant="body2">Max: {statistics.max}</Typography>
          <Typography variant="body2">Min: {statistics.min}</Typography>
        </Box>

        <Box>
          <Typography variant="subtitle2" gutterBottom>
            Data Points (Sorted & Memoized):
          </Typography>
          {sortedData.map(point => (
            <Box
              key={point.id}
              sx={{
                p: 1,
                mb: 1,
                bgcolor: selectedId === point.id ? 'action.selected' : 'background.paper',
                borderRadius: 1,
              }}
            >
              <Button
                variant="text"
                onClick={() => handleSelect(point)}
                fullWidth
                sx={{ justifyContent: 'flex-start' }}
              >
                <Typography variant="body2">
                  {point.label}: {point.value}
                </Typography>
              </Button>
            </Box>
          ))}
        </Box>
      </CardContent>
    </Card>
  );
};

export default React.memo(MemoizedComponent);
