import {
  AutoStories as LiteraryIcon,
  Psychology as PsychologyIcon,
  FormatQuote as QuoteIcon,
} from '@mui/icons-material';
import { Box, Card, CardContent, Paper, Typography } from '@mui/material';
import React from 'react';
import styles from './LiteraryDevicesAnalysis.module.scss';

interface Symbolism {
  element: string;
  meaning: string;
}

interface Irony {
  description: string;
  type: string;
}

interface LiteraryDevices {
  symbolism: Symbolism[];
  irony: Irony[];
}

interface LiteraryDevicesAnalysisProps {
  devices: LiteraryDevices;
  content: string;
}

export const LiteraryDevicesAnalysis: React.FC<LiteraryDevicesAnalysisProps> = ({
  devices,
  content,
}) => {
  // Helper function to find context for symbolism
  const findSymbolContext = (element: string): string | null => {
    const sentences = content.split(/[.!?]+/);
    const relevantSentence = sentences.find(sentence =>
      sentence.toLowerCase().includes(element.toLowerCase())
    );
    return relevantSentence?.trim() || null;
  };

  return (
    <Card className={styles.section}>
      <CardContent>
        <Box display="flex" alignItems="center" mb={2}>
          <LiteraryIcon sx={{ mr: 1 }} />
          <Typography variant="h6" component="h2">
            Literary Devices Analysis
          </Typography>
        </Box>

        <Box className={styles.devices}>
          <Box className={styles.symbolism}>
            <Typography variant="h6" gutterBottom>
              Symbolism
            </Typography>
            <Box className={styles.deviceList}>
              {devices.symbolism.map((symbol, index) => (
                <Paper key={index} className={styles.deviceItem} elevation={1}>
                  <Box className={styles.deviceHeader}>
                    <QuoteIcon fontSize="small" sx={{ mr: 1 }} />
                    <Typography variant="subtitle1" fontWeight="bold">
                      {symbol.element}
                    </Typography>
                  </Box>
                  <Typography variant="body2" className={styles.meaning}>
                    {symbol.meaning}
                  </Typography>
                  {findSymbolContext(symbol.element) && (
                    <Box className={styles.context}>
                      <Typography variant="body2" color="primary">
                        Context: "{findSymbolContext(symbol.element)}"
                      </Typography>
                    </Box>
                  )}
                </Paper>
              ))}
            </Box>
          </Box>

          <Box className={styles.irony}>
            <Typography variant="h6" gutterBottom>
              Irony
            </Typography>
            <Box className={styles.deviceList}>
              {devices.irony.map((irony, index) => (
                <Paper key={index} className={styles.deviceItem} elevation={1}>
                  <Box className={styles.deviceHeader}>
                    <PsychologyIcon fontSize="small" sx={{ mr: 1 }} />
                    <Typography variant="subtitle1" fontWeight="bold">
                      {irony.type} Irony
                    </Typography>
                  </Box>
                  <Typography variant="body2" className={styles.description}>
                    {irony.description}
                  </Typography>
                </Paper>
              ))}
            </Box>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};
