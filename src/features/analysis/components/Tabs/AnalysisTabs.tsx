import { Box, Tab, Tabs } from '@mui/material';
import React from 'react';
import { AnalysisTabsProps } from '@/features/analysis/components/Tabs/types/analysis';
import styles from 'AnalysisTabs.module.scss';

export const AnalysisTabs: React.FC<AnalysisTabsProps> = ({
  tabs,
  activeTab,
  onTabChange,
}) => {
  const handleChange = (_: React.SyntheticEvent, newValue: string) => {
    onTabChange(newValue);
  };

  return (
    <Box className={styles.container}>
      <Box className={styles.tabsContainer}>
        <Tabs
          value={activeTab}
          onChange={handleChange}
          variant="standard"
          scrollButtons={false}
          className={styles.tabs}
          TabIndicatorProps={{
            style: {
              height: 3,
            },
          }}
        >
          {tabs.map((tab) => (
            <Tab
              key={tab.id}
              value={tab.id}
              label={tab.label}
              icon={tab.icon}
              iconPosition="start"
              className={styles.tab}
              sx={{
                minHeight: 48,
                textTransform: 'none',
                fontWeight: activeTab === tab.id ? 600 : 400,
                fontSize: '0.875rem',
                color: activeTab === tab.id ? 'primary.main' : 'text.secondary',
                '&:hover': {
                  color: 'primary.main',
                  opacity: 0.8,
                },
              }}
            />
          ))}
        </Tabs>
      </Box>
      <Box className={styles.content}>
        {tabs.find((tab) => tab.id === activeTab)?.content}
      </Box>
    </Box>
  );
};
