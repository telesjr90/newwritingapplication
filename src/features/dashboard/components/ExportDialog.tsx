import {
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  Radio,
  RadioGroup,
} from '@mui/material';
import React, { useState } from 'react';
import type { ExportOptions } from '../types/dashboard';

interface ExportDialogProps {
  open: boolean;
  onClose: () => void;
  onExport: (options: ExportOptions) => Promise<void>;
  isExporting: boolean;
}

export const ExportDialog: React.FC<ExportDialogProps> = ({
  open,
  onClose,
  onExport,
  isExporting,
}) => {
  const [options, setOptions] = useState<ExportOptions>({
    format: 'json',
    includeStats: true,
    includeProjects: true,
    includeActivity: true,
  });

  const handleFormatChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setOptions(prev => ({
      ...prev,
      format: event.target.value as ExportOptions['format'],
    }));
  };

  const handleCheckboxChange = (field: keyof Omit<ExportOptions, 'format'>) => {
    setOptions(prev => ({
      ...prev,
      [field]: !prev[field],
    }));
  };

  const handleExport = async () => {
    await onExport(options);
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Export Dashboard Data</DialogTitle>
      <DialogContent>
        <Box sx={{ mt: 2 }}>
          <FormControl component="fieldset">
            <RadioGroup value={options.format} onChange={handleFormatChange}>
              <FormControlLabel value="json" control={<Radio />} label="JSON" />
              <FormControlLabel value="csv" control={<Radio />} label="CSV" />
              <FormControlLabel value="pdf" control={<Radio />} label="PDF" />
            </RadioGroup>
          </FormControl>
        </Box>

        <Box sx={{ mt: 3 }}>
          <FormControlLabel
            control={
              <Checkbox
                checked={options.includeStats}
                onChange={() => handleCheckboxChange('includeStats')}
              />
            }
            label="Include Statistics"
          />
          <FormControlLabel
            control={
              <Checkbox
                checked={options.includeProjects}
                onChange={() => handleCheckboxChange('includeProjects')}
              />
            }
            label="Include Projects"
          />
          <FormControlLabel
            control={
              <Checkbox
                checked={options.includeActivity}
                onChange={() => handleCheckboxChange('includeActivity')}
              />
            }
            label="Include Activity"
          />
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={isExporting}>
          Cancel
        </Button>
        <Button
          onClick={handleExport}
          variant="contained"
          disabled={isExporting}
          startIcon={isExporting ? <CircularProgress size={20} /> : null}
        >
          {isExporting ? 'Exporting...' : 'Export'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
