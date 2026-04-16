import {
    ExpandMore,
    Help,
    Info,
    Lightbulb,
    Warning,
} from '@mui/icons-material';
import {
    Accordion,
    AccordionDetails,
    AccordionSummary,
    Box,
    List,
    ListItem,
    ListItemIcon,
    ListItemText,
    Paper,
    Tooltip,
    Typography,
} from '@mui/material';
import React from 'react';
import { useRecoilValue } from 'recoil';
import { analysisStatusState } from '@/features/analysis/components/store/analysis/analysisAtoms';

interface GuideSection {
  title: string;
  content: string;
  icon: React.ReactNode;
  tooltip?: string;
}

export const UserGuide: React.FC = () => {
  const status = useRecoilValue(analysisStatusState);

  const guideSections: GuideSection[] = [
    {
      title: 'Getting Started',
      content: 'Enter your text in the editor to begin analysis. The system will process your text using multiple NLP models locally.',
      icon: <Info color="primary" />,
      tooltip: 'Basic information about using the system'
    },
    {
      title: 'Analysis Process',
      content: 'The analysis happens in stages: initialization, processing, validation, and completion. Progress is shown in real-time.',
      icon: <Help color="info" />,
      tooltip: 'Understanding the analysis workflow'
    },
    {
      title: 'Tips & Best Practices',
      content: 'For best results, ensure your text is properly formatted and contains complete sentences. The system works best with clear, well-structured content.',
      icon: <Lightbulb color="warning" />,
      tooltip: 'Helpful tips for optimal results'
    }
  ];

  const errorSection = status.error ? {
    title: 'Troubleshooting',
    content: `Current Issue: ${status.error}. Try refreshing the page or checking your input if the problem persists.`,
    icon: <Warning color="error" />,
    tooltip: 'Current system status and troubleshooting tips'
  } : null;

  return (
    <Paper elevation={0} className="p-4">
      <Box display="flex" flexDirection="column" gap={2}>
        <Typography variant="h6" color="text.primary" gutterBottom>
          User Guide
        </Typography>

        {guideSections.map((section) => (
          <Accordion key={section.title} elevation={0}>
            <Tooltip title={section.tooltip || ''} placement="top-start" arrow>
              <AccordionSummary
                expandIcon={<ExpandMore />}
                aria-label={section.title}
                className="hover:bg-gray-50"
              >
                <Box display="flex" alignItems="center" gap={2}>
                  {section.icon}
                  <Typography>{section.title}</Typography>
                </Box>
              </AccordionSummary>
            </Tooltip>
            <AccordionDetails>
              <Typography color="text.secondary" variant="body2">
                {section.content}
              </Typography>
            </AccordionDetails>
          </Accordion>
        ))}

        {errorSection && (
          <Accordion elevation={0} expanded={!!status.error}>
            <AccordionSummary
              expandIcon={<ExpandMore />}
              aria-label="Troubleshooting"
              className="bg-red-50"
            >
              <Box display="flex" alignItems="center" gap={2}>
                {errorSection.icon}
                <Typography color="error">{errorSection.title}</Typography>
              </Box>
            </AccordionSummary>
            <AccordionDetails className="bg-red-50">
              <Typography color="error" variant="body2">
                {errorSection.content}
              </Typography>
            </AccordionDetails>
          </Accordion>
        )}

        <List dense className="mt-4">
          <ListItem>
            <ListItemIcon>
              <Info fontSize="small" />
            </ListItemIcon>
            <ListItemText
              primary="Need Help?"
              secondary="If you need additional assistance, check our documentation or contact support."
            />
          </ListItem>
        </List>
      </Box>
    </Paper>
  );
};
