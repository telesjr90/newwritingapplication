import { formatNumber, formatPercent } from '@/utils/format';
import {
  Group as CharacterIcon,
  Style as DeviceIcon,
  Refresh as RefreshIcon,
  BarChart as StatsIcon,
  AutoStories as ThemeIcon,
} from '@mui/icons-material';
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  CircularProgress,
  Divider,
  Grid,
  IconButton,
  LinearProgress,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  MenuItem,
  Select,
  Tab,
  Tabs,
  Typography,
  useTheme,
} from '@mui/material';
import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from 'recharts';
import { useProjectAnalysis } from '../../hooks/useProjectAnalysis';
import type { ProjectAnalysisProps } from '../../types/analysis';
import styles from './ProjectAnalysis.module.scss';

export const ProjectAnalysis: React.FC<ProjectAnalysisProps> = ({
  projectId,
  initialData,
  onThemeClick,
  onCharacterClick,
  onDeviceClick,
  onAnalysisComplete,
  className,
}) => {
  const theme = useTheme();
  const {
    state,
    filters,
    currentView,
    setView,
    setFilters,
    selectTheme,
    selectCharacter,
    selectDevice,
    refreshAnalysis,
    filteredThemes,
    filteredCharacters,
    filteredDevices,
    themeStrengthDistribution,
    characterRoleDistribution,
    deviceTypeDistribution,
  } = useProjectAnalysis({
    projectId,
    initialData,
    onAnalysisComplete,
  });

  const handleViewChange = (_: React.SyntheticEvent, newView: string) => {
    setView(newView as 'themes' | 'characters' | 'devices' | 'statistics');
  };

  const handleThemeStrengthChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setFilters({ themeStrength: Number(event.target.value) });
  };

  const handleCharacterRoleChange = (event: React.ChangeEvent<{ value: unknown }>) => {
    setFilters({ characterRole: event.target.value as string[] });
  };

  const handleDeviceTypeChange = (event: React.ChangeEvent<{ value: unknown }>) => {
    setFilters({ deviceTypes: event.target.value as string[] });
  };

  if (state.loading) {
    return (
      <Box display="flex" flexDirection="column" alignItems="center" justifyContent="center" p={4}>
        <CircularProgress size={48} />
        <Typography variant="h6" mt={2}>
          Analyzing Project...
        </Typography>
        <LinearProgress
          variant="determinate"
          value={state.analysisProgress}
          sx={{ width: '100%', mt: 2 }}
        />
      </Box>
    );
  }

  if (state.error) {
    return (
      <Box display="flex" flexDirection="column" alignItems="center" justifyContent="center" p={4}>
        <Typography color="error" variant="h6">
          {state.error.message}
        </Typography>
        <IconButton onClick={refreshAnalysis} color="primary" sx={{ mt: 2 }}>
          <RefreshIcon />
        </IconButton>
      </Box>
    );
  }

  return (
    <Box className={`${styles.container} ${className}`}>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h5" component="h1">
          Project Analysis
        </Typography>
        <IconButton onClick={refreshAnalysis} color="primary">
          <RefreshIcon />
        </IconButton>
      </Box>

      {/* Navigation Tabs */}
      <Tabs value={currentView} onChange={handleViewChange} className={styles.tabs}>
        <Tab icon={<ThemeIcon />} label="Themes" value="themes" />
        <Tab icon={<CharacterIcon />} label="Characters" value="characters" />
        <Tab icon={<DeviceIcon />} label="Literary Devices" value="devices" />
        <Tab icon={<StatsIcon />} label="Statistics" value="statistics" />
      </Tabs>

      <Box mt={3}>
        {currentView === 'themes' && (
          <Grid container spacing={3}>
            {/* Theme Distribution Chart */}
            <Grid item xs={12} md={6}>
              <Card>
                <CardHeader title="Theme Strength Distribution" />
                <Divider />
                <CardContent>
                  <Box height={300}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={themeStrengthDistribution.map((value, i) => ({
                          range: `${i * 10}-${(i + 1) * 10}%`,
                          count: value,
                        }))}
                      >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="range" />
                        <YAxis />
                        <RechartsTooltip />
                        <Bar dataKey="count" fill={theme.palette.primary.main} />
                      </BarChart>
                    </ResponsiveContainer>
                  </Box>
                </CardContent>
              </Card>
            </Grid>

            {/* Theme List */}
            <Grid item xs={12} md={6}>
              <Card>
                <CardHeader
                  title="Themes"
                  action={
                    <Select
                      value={filters.themeStrength}
                      onChange={handleThemeStrengthChange}
                      size="small"
                    >
                      <MenuItem value={0}>All Strengths</MenuItem>
                      <MenuItem value={0.3}>Medium & Strong</MenuItem>
                      <MenuItem value={0.7}>Strong Only</MenuItem>
                    </Select>
                  }
                />
                <Divider />
                <CardContent>
                  <List>
                    {filteredThemes.map(theme => (
                      <ListItem
                        key={theme.id}
                        button
                        onClick={() => {
                          selectTheme(theme.id);
                          onThemeClick?.(theme.id);
                        }}
                      >
                        <ListItemIcon>
                          <ThemeIcon color={theme.strength > 0.7 ? 'primary' : 'action'} />
                        </ListItemIcon>
                        <ListItemText
                          primary={theme.name}
                          secondary={`${theme.examples.length} examples`}
                        />
                        <Typography variant="body2" color="textSecondary">
                          {formatPercent(theme.strength)}
                        </Typography>
                      </ListItem>
                    ))}
                  </List>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        )}

        {currentView === 'characters' && (
          <Grid container spacing={3}>
            {/* Character Role Distribution */}
            <Grid item xs={12} md={6}>
              <Card>
                <CardHeader title="Character Role Distribution" />
                <Divider />
                <CardContent>
                  <Box height={300}>
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={Object.entries(characterRoleDistribution).map(([role, count]) => ({
                            name: role,
                            value: count,
                          }))}
                          dataKey="value"
                          nameKey="name"
                          label={({ name, value }) => `${name}: ${value}`}
                        >
                          {Object.keys(characterRoleDistribution).map((_, index) => (
                            <Cell
                              key={`cell-${index}`}
                              fill={
                                theme.palette.augmentColor({
                                  color: { main: theme.palette.primary.main },
                                }).dark
                              }
                            />
                          ))}
                        </Pie>
                        <RechartsTooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </Box>
                </CardContent>
              </Card>
            </Grid>

            {/* Character List */}
            <Grid item xs={12} md={6}>
              <Card>
                <CardHeader
                  title="Characters"
                  action={
                    <Select
                      multiple
                      value={filters.characterRole}
                      onChange={handleCharacterRoleChange}
                      size="small"
                      renderValue={selected => (selected as string[]).join(', ')}
                    >
                      <MenuItem value="protagonist">Protagonist</MenuItem>
                      <MenuItem value="antagonist">Antagonist</MenuItem>
                      <MenuItem value="supporting">Supporting</MenuItem>
                      <MenuItem value="minor">Minor</MenuItem>
                    </Select>
                  }
                />
                <Divider />
                <CardContent>
                  <List>
                    {filteredCharacters.map(character => (
                      <ListItem
                        key={character.id}
                        button
                        onClick={() => {
                          selectCharacter(character.id);
                          onCharacterClick?.(character.id);
                        }}
                      >
                        <ListItemIcon>
                          <CharacterIcon
                            color={character.role === 'protagonist' ? 'primary' : 'action'}
                          />
                        </ListItemIcon>
                        <ListItemText
                          primary={character.name}
                          secondary={`${character.appearances.length} appearances`}
                        />
                        <Typography variant="body2" color="textSecondary">
                          {character.role}
                        </Typography>
                      </ListItem>
                    ))}
                  </List>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        )}

        {currentView === 'devices' && (
          <Grid container spacing={3}>
            {/* Literary Device Distribution */}
            <Grid item xs={12} md={6}>
              <Card>
                <CardHeader title="Literary Device Distribution" />
                <Divider />
                <CardContent>
                  <Box height={300}>
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={Object.entries(deviceTypeDistribution).map(([type, count]) => ({
                            name: type,
                            value: count,
                          }))}
                          dataKey="value"
                          nameKey="name"
                          label={({ name, value }) => `${name}: ${value}`}
                        >
                          {Object.keys(deviceTypeDistribution).map((_, index) => (
                            <Cell
                              key={`cell-${index}`}
                              fill={
                                theme.palette.augmentColor({
                                  color: { main: theme.palette.secondary.main },
                                }).dark
                              }
                            />
                          ))}
                        </Pie>
                        <RechartsTooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </Box>
                </CardContent>
              </Card>
            </Grid>

            {/* Literary Device List */}
            <Grid item xs={12} md={6}>
              <Card>
                <CardHeader
                  title="Literary Devices"
                  action={
                    <Select
                      multiple
                      value={filters.deviceTypes}
                      onChange={handleDeviceTypeChange}
                      size="small"
                      renderValue={selected => (selected as string[]).join(', ')}
                    >
                      <MenuItem value="metaphor">Metaphor</MenuItem>
                      <MenuItem value="simile">Simile</MenuItem>
                      <MenuItem value="personification">Personification</MenuItem>
                      <MenuItem value="imagery">Imagery</MenuItem>
                      <MenuItem value="symbolism">Symbolism</MenuItem>
                    </Select>
                  }
                />
                <Divider />
                <CardContent>
                  <List>
                    {filteredDevices.map(device => (
                      <ListItem
                        key={device.id}
                        button
                        onClick={() => {
                          selectDevice(device.id);
                          onDeviceClick?.(device.id);
                        }}
                      >
                        <ListItemIcon>
                          <DeviceIcon color="action" />
                        </ListItemIcon>
                        <ListItemText
                          primary={device.type}
                          secondary={device.text.substring(0, 60) + '...'}
                        />
                      </ListItem>
                    ))}
                  </List>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        )}

        {currentView === 'statistics' && state.data?.statistics && (
          <Grid container spacing={3}>
            {/* Text Statistics */}
            <Grid item xs={12} md={6}>
              <Card>
                <CardHeader title="Text Statistics" />
                <Divider />
                <CardContent>
                  <List>
                    <ListItem>
                      <ListItemText primary="Word Count" />
                      <Typography>{formatNumber(state.data.statistics.wordCount)}</Typography>
                    </ListItem>
                    <ListItem>
                      <ListItemText primary="Average Word Length" />
                      <Typography>
                        {formatNumber(state.data.statistics.averageWordLength, 1)} characters
                      </Typography>
                    </ListItem>
                    <ListItem>
                      <ListItemText primary="Average Sentence Length" />
                      <Typography>
                        {formatNumber(state.data.statistics.averageSentenceLength, 1)} words
                      </Typography>
                    </ListItem>
                    <ListItem>
                      <ListItemText primary="Readability Score" />
                      <Typography>
                        {formatNumber(state.data.statistics.readabilityScore, 1)}
                      </Typography>
                    </ListItem>
                    <ListItem>
                      <ListItemText primary="Vocabulary Diversity" />
                      <Typography>
                        {formatPercent(state.data.statistics.vocabularyDiversity)}
                      </Typography>
                    </ListItem>
                  </List>
                </CardContent>
              </Card>
            </Grid>

            {/* Emotional Tone */}
            <Grid item xs={12} md={6}>
              <Card>
                <CardHeader title="Emotional Tone" />
                <Divider />
                <CardContent>
                  <Box height={300}>
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={Object.entries(state.data.statistics.emotionalTone).map(
                            ([tone, value]) => ({
                              name: tone,
                              value,
                            })
                          )}
                          dataKey="value"
                          nameKey="name"
                          label={({ name, value }) => `${name}: ${formatPercent(value)}`}
                        >
                          <Cell fill={theme.palette.success.main} /> {/* Positive */}
                          <Cell fill={theme.palette.error.main} /> {/* Negative */}
                          <Cell fill={theme.palette.grey[500]} /> {/* Neutral */}
                        </Pie>
                        <RechartsTooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        )}
      </Box>
    </Box>
  );
};
