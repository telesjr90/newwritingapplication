import styles from '@/features/analysis/components/sections/NarrativeAnalysis.module.scss';
import { Box, Card, CardContent, Typography } from '@mui/material';
import Divider from '@mui/material/Divider';
import React from 'react';

interface Setting {
  name: string;
  description: string;
  significance: string;
}

interface NarrativeStructure {
  exposition: string[];
  development: string[];
  resolution: string[];
}

interface DialogueAnalysis {
  count: number;
  examples: string[];
}

interface NarrativeAnalysisProps {
  settings: Setting[];
  synopsis: string;
  content: string;
}

export const NarrativeAnalysis: React.FC<NarrativeAnalysisProps> = ({
  settings,
  synopsis,
  content,
}) => {
  const analyzeNarrativeStructure = (): NarrativeStructure => {
    const sentences = content.split(/[.!?]+/).filter(Boolean);

    return {
      exposition: sentences.slice(0, Math.floor(sentences.length * 0.3)),
      development: sentences.slice(
        Math.floor(sentences.length * 0.3),
        Math.floor(sentences.length * 0.7)
      ),
      resolution: sentences.slice(Math.floor(sentences.length * 0.7)),
    };
  };

  const analyzeDialogue = (): DialogueAnalysis => {
    const dialogueLines = content.match(/"[^"]+"/g) || [];
    return {
      count: dialogueLines.length,
      examples: dialogueLines.slice(0, 3),
    };
  };

  const structure = analyzeNarrativeStructure();
  const dialogue = analyzeDialogue();

  return (
    <Card className={styles.narrativeAnalysis}>
      <CardContent>
        <Typography variant="h6" component="h2" gutterBottom>
          Narrative Analysis
        </Typography>

        <Box className={styles.synopsis}>
          <Typography variant="subtitle1" gutterBottom>
            Synopsis
          </Typography>
          <Typography variant="body1" paragraph>
            {synopsis}
          </Typography>
        </Box>

        <Divider className={styles.divider} />

        <Box className={styles.structure}>
          <Typography variant="subtitle1" gutterBottom>
            Narrative Structure
          </Typography>
          <Box className={styles.structureSection}>
            <Typography variant="h6" component="h3" gutterBottom>
              Exposition
            </Typography>
            <Typography variant="body2" paragraph>
              {structure.exposition.join(' ')}
            </Typography>
          </Box>
          <Box className={styles.structureSection}>
            <Typography variant="h6" component="h3" gutterBottom>
              Development
            </Typography>
            <Typography variant="body2" paragraph>
              {structure.development.join(' ')}
            </Typography>
          </Box>
          <Box className={styles.structureSection}>
            <Typography variant="h6" component="h3" gutterBottom>
              Resolution
            </Typography>
            <Typography variant="body2" paragraph>
              {structure.resolution.join(' ')}
            </Typography>
          </Box>
        </Box>

        <Divider className={styles.divider} />

        <Box className={styles.dialogue}>
          <Typography variant="subtitle1" gutterBottom>
            Dialogue Analysis
          </Typography>
          <Typography variant="body2" paragraph>
            Contains {dialogue.count} lines of dialogue, showing character interactions and
            development.
          </Typography>
          <Box className={styles.dialogueExamples}>
            {dialogue.examples.map((line, index) => (
              <Typography key={index} variant="body2" color="textSecondary" paragraph>
                {line}
              </Typography>
            ))}
          </Box>
        </Box>

        <Divider className={styles.divider} />

        <Box className={styles.settings}>
          <Typography variant="subtitle1" gutterBottom>
            Settings
          </Typography>
          {settings.map((setting, index) => (
            <Box key={index} className={styles.setting}>
              <Typography variant="h6" component="h3" gutterBottom>
                {setting.name}
              </Typography>
              <Typography variant="body1" paragraph>
                {setting.description}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Significance: {setting.significance}
              </Typography>
            </Box>
          ))}
        </Box>
      </CardContent>
    </Card>
  );
};
