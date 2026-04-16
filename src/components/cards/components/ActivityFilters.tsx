import type { User } from '@/types/user';
import {
  Box,
  Chip,
  FormControl,
  InputLabel,
  MenuItem,
  OutlinedInput,
  Select,
  SelectChangeEvent,
  Stack,
  TextField,
} from '@mui/material';
import { DateRangePicker } from '@mui/x-date-pickers-pro';
import React from 'react';
import type { ActivityFilter, ActivityType } from '../types/activity';

interface ActivityFiltersProps {
  filter: ActivityFilter;
  onFilterChange: (filter: Partial<ActivityFilter>) => void;
  availableUsers: User[];
  availableProjects: Array<{ id: string; title: string }>;
}

const ACTIVITY_TYPES: Array<{ value: ActivityType; label: string }> = [
  { value: 'create', label: 'Created' },
  { value: 'update', label: 'Updated' },
  { value: 'delete', label: 'Deleted' },
  { value: 'comment', label: 'Commented' },
  { value: 'share', label: 'Shared' },
  { value: 'export', label: 'Exported' },
];

export const ActivityFilters: React.FC<ActivityFiltersProps> = ({
  filter,
  onFilterChange,
  availableUsers,
  availableProjects,
}) => {
  const handleTypeChange = (event: SelectChangeEvent<ActivityType[]>): void => {
    onFilterChange({ types: event.target.value as ActivityType[] });
  };

  const handleUserChange = (event: SelectChangeEvent<string[]>): void => {
    onFilterChange({ users: event.target.value as string[] });
  };

  const handleProjectChange = (event: SelectChangeEvent<string[]>): void => {
    onFilterChange({ projects: event.target.value as string[] });
  };

  const handleDateRangeChange = (newValue: [Date | null, Date | null] | null): void => {
    onFilterChange({
      dateRange: newValue?.[0] && newValue?.[1] ? { start: newValue[0], end: newValue[1] } : null,
    });
  };

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>): void => {
    onFilterChange({ search: event.target.value });
  };

  return (
    <Stack spacing={2}>
      <FormControl fullWidth>
        <InputLabel>Activity Types</InputLabel>
        <Select<ActivityType[]>
          multiple
          value={filter.types}
          onChange={handleTypeChange}
          input={<OutlinedInput label="Activity Types" />}
          renderValue={selected => (
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
              {selected.map(value => (
                <Chip
                  key={value}
                  label={ACTIVITY_TYPES.find(type => type.value === value)?.label}
                  size="small"
                />
              ))}
            </Box>
          )}
        >
          {ACTIVITY_TYPES.map(type => (
            <MenuItem key={type.value} value={type.value}>
              {type.label}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      <FormControl fullWidth>
        <InputLabel>Users</InputLabel>
        <Select<string[]>
          multiple
          value={filter.users}
          onChange={handleUserChange}
          input={<OutlinedInput label="Users" />}
          renderValue={selected => (
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
              {selected.map(value => (
                <Chip
                  key={value}
                  label={availableUsers.find(user => user.id === value)?.name}
                  size="small"
                />
              ))}
            </Box>
          )}
        >
          {availableUsers.map(user => (
            <MenuItem key={user.id} value={user.id}>
              {user.name}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      <FormControl fullWidth>
        <InputLabel>Projects</InputLabel>
        <Select<string[]>
          multiple
          value={filter.projects}
          onChange={handleProjectChange}
          input={<OutlinedInput label="Projects" />}
          renderValue={selected => (
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
              {selected.map(value => (
                <Chip
                  key={value}
                  label={availableProjects.find(project => project.id === value)?.title}
                  size="small"
                />
              ))}
            </Box>
          )}
        >
          {availableProjects.map(project => (
            <MenuItem key={project.id} value={project.id}>
              {project.title}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      <DateRangePicker
        value={filter.dateRange ? [filter.dateRange.start, filter.dateRange.end] : null}
        onChange={handleDateRangeChange}
        slotProps={{
          textField: { size: 'small' },
          actionBar: { actions: ['clear'] },
        }}
      />

      <TextField
        fullWidth
        size="small"
        label="Search"
        value={filter.search}
        onChange={handleSearchChange}
        placeholder="Search in activities..."
      />
    </Stack>
  );
};
