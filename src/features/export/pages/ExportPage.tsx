import {
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  CircularProgress,
  FormControlLabel,
  FormGroup,
  Typography,
} from '@mui/material';
import React from 'react';
import styles from './ExportPage.module.scss';

interface ExportOption {
  id: string;
  label: string;
  description: string;
  format: 'pdf' | 'docx' | 'epub' | 'markdown';
}

export const ExportPage: React.FC = () => {
  const [selectedFormats, setSelectedFormats] = React.useState<string[]>([]);
  const [isExporting, setIsExporting] = React.useState(false);

  const exportOptions: ExportOption[] = [
    {
      id: 'pdf',
      label: 'PDF Document',
      description: 'Export as a formatted PDF document',
      format: 'pdf',
    },
    {
      id: 'docx',
      label: 'Microsoft Word',
      description: 'Export as an editable Word document',
      format: 'docx',
    },
    {
      id: 'epub',
      label: 'EPUB eBook',
      description: 'Export as an EPUB file for e-readers',
      format: 'epub',
    },
    {
      id: 'markdown',
      label: 'Markdown',
      description: 'Export as plain text Markdown files',
      format: 'markdown',
    },
  ];

  const handleFormatToggle = (formatId: string): void => {
    setSelectedFormats(prev =>
      prev.includes(formatId) ? prev.filter(id => id !== formatId) : [...prev, formatId]
    );
  };

  const handleExport = async (): Promise<void> => {
    setIsExporting(true);
    // TODO: Implement actual export logic
    await new Promise(resolve => setTimeout(resolve, 1500));
    setIsExporting(false);
  };

  return (
    <div className={styles.exportPage}>
      <Card>
        <CardContent>
          <Typography variant="h4" gutterBottom>
            Export Project
          </Typography>
          <FormGroup className={styles.exportOptions}>
            {exportOptions.map(option => (
              <Box key={option.id} className={styles.exportOption} sx={{ mb: 2 }}>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={selectedFormats.includes(option.id)}
                      onChange={() => handleFormatToggle(option.id)}
                    />
                  }
                  label={
                    <Box>
                      <Typography variant="subtitle1">{option.label}</Typography>
                      <Typography variant="body2" color="textSecondary">
                        {option.description}
                      </Typography>
                    </Box>
                  }
                />
              </Box>
            ))}
          </FormGroup>
          <Box className={styles.actions} sx={{ mt: 3 }}>
            <Button
              variant="contained"
              color="primary"
              onClick={handleExport}
              disabled={selectedFormats.length === 0 || isExporting}
              startIcon={isExporting && <CircularProgress size={20} color="inherit" />}
            >
              {isExporting ? 'Exporting...' : 'Export Selected Formats'}
            </Button>
          </Box>
        </CardContent>
      </Card>
    </div>
  );
};

export default ExportPage;
