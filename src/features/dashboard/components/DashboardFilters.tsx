import SearchIcon from '@mui/icons-material/Search';
import { Box, Chip, InputAdornment, MenuItem, Select, TextField, useTheme } from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers';
import React from 'react';
import type { ProjectFilter } from '../types/dashboard';

interface DashboardFiltersProps {
  filters: ProjectFilter;
  onFilterChange: (filters: Partial<ProjectFilter>) => void;
  availableTags: string[];
}

export const DashboardFilters: React.FC<DashboardFiltersProps> = ({
  filters,
  onFilterChange,
  availableTags,
}) => {
  const theme = useTheme();

  const handleStatusChange = (event: React.ChangeEvent<{ value: unknown }>) => {
    onFilterChange({ status: event.target.value as ProjectFilter['status'] });
  };

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    onFilterChange({ searchQuery: event.target.value });
  };

  const handleDateChange = (startDate: Date | null, endDate: Date | null) => {
    onFilterChange({
      dateRange: startDate && endDate ? { startDate, endDate } : null,
    });
  };

  const handleTagChange = (event: React.ChangeEvent<{ value: unknown }>) => {
    onFilterChange({ tags: event.target.value as string[] });
  };

  const menuProps = {
    PaperProps: {
      sx: {
        backgroundColor: theme.palette.background.paper,
        color: theme.palette.text.primary,
        '& .MuiMenuItem-root': {
          color: theme.palette.text.primary,
          '&:hover': {
            backgroundColor: theme.palette.action.hover,
          },
          '&.Mui-selected': {
            backgroundColor: theme.palette.action.selected,
            '&:hover': {
              backgroundColor: theme.palette.action.selected,
            },
          },
        },
      },
    },
  };

  return (
    <Box
      sx={{
        display: 'flex',
        gap: 2,
        flexWrap: 'wrap',
        mb: 3,
        '& .MuiInputBase-root': {
          backgroundColor: theme.palette.background.paper,
          color: theme.palette.text.primary,
          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: theme.palette.divider,
          },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: theme.palette.action.hover,
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: theme.palette.primary.main,
          },
        },
        '& .MuiInputLabel-root': {
          color: theme.palette.text.secondary,
        },
        '& .MuiSvgIcon-root': {
          color: theme.palette.text.secondary,
        },
        '& .MuiChip-root': {
          backgroundColor: theme.palette.primary.dark,
          color: theme.palette.primary.contrastText,
          '& .MuiChip-deleteIcon': {
            color: theme.palette.primary.contrastText,
            opacity: 0.8,
            '&:hover': {
              opacity: 1,
            },
          },
        },
      }}
    >
      <TextField
        size="small"
        placeholder="Search projects..."
        value={filters.searchQuery}
        onChange={handleSearchChange}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon />
            </InputAdornment>
          ),
        }}
      />

      <Select
        size="small"
        value={filters.status}
        onChange={handleStatusChange}
        displayEmpty
        MenuProps={menuProps}
      >
        <MenuItem value="all">All Status</MenuItem>
        <MenuItem value="active">Active</MenuItem>
        <MenuItem value="completed">Completed</MenuItem>
        <MenuItem value="archived">Archived</MenuItem>
      </Select>

      <Box sx={{ display: 'flex', gap: 1 }}>
        <DatePicker
          label="Start Date"
          value={filters.dateRange?.startDate || null}
          onChange={date => handleDateChange(date, filters.dateRange?.endDate || null)}
          slotProps={{
            textField: {
              size: 'small',
              sx: {
                '& .MuiInputBase-root': {
                  backgroundColor: theme.palette.background.paper,
                  color: theme.palette.text.primary,
                },
              },
            },
          }}
        />
        <DatePicker
          label="End Date"
          value={filters.dateRange?.endDate || null}
          onChange={date => handleDateChange(filters.dateRange?.startDate || null, date)}
          slotProps={{
            textField: {
              size: 'small',
              sx: {
                '& .MuiInputBase-root': {
                  backgroundColor: theme.palette.background.paper,
                  color: theme.palette.text.primary,
                },
              },
            },
          }}
        />
      </Box>

      <Select
        size="small"
        multiple
        value={filters.tags}
        onChange={handleTagChange}
        MenuProps={menuProps}
        renderValue={selected => (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
            {(selected as string[]).map(tag => (
              <Chip key={tag} label={tag} size="small" />
            ))}
          </Box>
        )}
      >
        {availableTags.map(tag => (
          <MenuItem key={tag} value={tag}>
            {tag}
          </MenuItem>
        ))}
      </Select>
    </Box>
  );
};
