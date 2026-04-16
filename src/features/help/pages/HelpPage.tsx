import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Card,
  CardContent,
  Typography,
} from '@mui/material';
import React from 'react';
import styles from './HelpPage.module.scss';

interface HelpSection {
  id: string;
  title: string;
  content: string;
  subsections?: {
    title: string;
    content: string;
  }[];
}

export const HelpPage: React.FC = () => {
  const helpSections: HelpSection[] = [
    {
      id: 'getting-started',
      title: 'Getting Started',
      content: 'Learn the basics of using the writing assistant.',
      subsections: [
        {
          title: 'Creating Your First Project',
          content: 'Step-by-step guide to creating and setting up your first writing project.',
        },
        {
          title: 'Understanding the Interface',
          content: 'Overview of the main interface elements and their functions.',
        },
      ],
    },
    {
      id: 'writing-tools',
      title: 'Writing Tools',
      content: 'Explore the various writing and analysis tools available.',
      subsections: [
        {
          title: 'Editor Features',
          content: 'Learn about the powerful features in the writing editor.',
        },
        {
          title: 'Analysis Tools',
          content: 'Understand how to use the analysis tools to improve your writing.',
        },
      ],
    },
    {
      id: 'troubleshooting',
      title: 'Troubleshooting',
      content: 'Common issues and their solutions.',
      subsections: [
        {
          title: 'Common Problems',
          content: 'Solutions to frequently encountered issues.',
        },
        {
          title: 'Contact Support',
          content: 'How to get help when you need it.',
        },
      ],
    },
  ];

  return (
    <div className={styles.helpPage}>
      <Card>
        <CardContent>
          <Typography variant="h4" gutterBottom>
            Help & Support
          </Typography>
          <Box className={styles.helpContent}>
            {helpSections.map(section => (
              <Accordion key={section.id}>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Typography variant="h6">{section.title}</Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Typography variant="body1" paragraph>
                    {section.content}
                  </Typography>
                  {section.subsections && (
                    <Box className={styles.subsections}>
                      {section.subsections.map((subsection, index) => (
                        <Box key={index} className={styles.subsection} sx={{ mb: 2 }}>
                          <Typography variant="subtitle1" gutterBottom>
                            {subsection.title}
                          </Typography>
                          <Typography variant="body2">{subsection.content}</Typography>
                        </Box>
                      ))}
                    </Box>
                  )}
                </AccordionDetails>
              </Accordion>
            ))}
          </Box>
        </CardContent>
      </Card>
    </div>
  );
};

export default HelpPage;
