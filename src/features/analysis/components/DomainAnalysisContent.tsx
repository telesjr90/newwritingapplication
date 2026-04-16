import { Box, Card, Grid, Tab, Tabs } from '@mui/material';
import React, { useState } from 'react';
import { DomainAnalysis } from '@/features/analysis/components/types/domain';
import { BeliefMetrics } from '@/features/analysis/components/BeliefMetrics';
import { DomainOverview } from '@/features/analysis/components/DomainOverview';
import { DomainPatternList } from '@/features/analysis/components/DomainPatternList';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`domain-analysis-tabpanel-${index}`}
      aria-labelledby={`domain-analysis-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

interface DomainAnalysisContentProps {
  analysis: DomainAnalysis;
  className?: string;
}

export const DomainAnalysisContent: React.FC<DomainAnalysisContentProps> = ({
  analysis,
  className,
}) => {
  const [tabValue, setTabValue] = useState(0);

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  return (
    <Card className={className}>
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          aria-label="Domain analysis tabs"
          variant="fullWidth"
        >
          <Tab label="Overview" id="domain-analysis-tab-0" />
          <Tab label="Domains" id="domain-analysis-tab-1" />
          <Tab label="Detailed Metrics" id="domain-analysis-tab-2" />
        </Tabs>
      </Box>

      <TabPanel value={tabValue} index={0}>
        <DomainOverview
          summary={analysis.summary}
          recommendations={analysis.recommendations}
        />
      </TabPanel>

      <TabPanel value={tabValue} index={1}>
        <Grid container spacing={3}>
          {analysis.domains.map((domain) => (
            <Grid item xs={12} md={6} key={domain.id}>
              <DomainPatternList
                positivePatterns={domain.patterns}
                negativePatterns={domain.antiPatterns}
              />
            </Grid>
          ))}
        </Grid>
      </TabPanel>

      <TabPanel value={tabValue} index={2}>
        <BeliefMetrics metrics={analysis.metrics} />
      </TabPanel>
    </Card>
  );
};
