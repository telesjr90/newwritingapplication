import styles from '@/features/project/components/ProjectFilters/ProjectFilters.module.scss';
import { ProjectFilters as ProjectFiltersType } from '@/features/project/components/ProjectFilters/types';
import { Clear, FilterList, Search, Sort, Star, StarBorder } from '@mui/icons-material';
import {
  Box,
  Chip,
  FormControl,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  SelectChangeEvent,
  TextField,
  ToggleButton,
  Typography,
} from '@mui/material';
import clsx from 'clsx';

interface ProjectFiltersProps {
  filters: ProjectFiltersType;
  availableGenres: string[];
  onUpdateFilters: (filters: ProjectFiltersType) => void;
  onClearFilters: () => void;
}

export const ProjectFilters = ({
  filters,
  availableGenres,
  onUpdateFilters,
  onClearFilters,
}: ProjectFiltersProps) => {
  const handleTypeChange = (event: SelectChangeEvent<string>) => {
    onUpdateFilters({
      ...filters,
      type: event.target.value as ProjectFiltersType['type'],
    });
  };

  const handleGenreChange = (event: SelectChangeEvent<string>) => {
    onUpdateFilters({
      ...filters,
      genre: event.target.value,
    });
  };

  const handleSortChange = (event: SelectChangeEvent<string>) => {
    onUpdateFilters({
      ...filters,
      sortBy: event.target.value as ProjectFiltersType['sortBy'],
    });
  };

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    onUpdateFilters({
      ...filters,
      search: event.target.value,
    });
  };

  const handleFavoriteToggle = () => {
    onUpdateFilters({
      ...filters,
      favoritesOnly: !filters.favoritesOnly,
    });
  };

  const getActiveFiltersCount = () => {
    let count = 0;
    if (filters.type) {
      count++;
    }
    if (filters.genre) {
      count++;
    }
    if (filters.search) {
      count++;
    }
    if (filters.favoritesOnly) {
      count++;
    }
    return count;
  };

  return (
    <Box className={styles['project-filters__container']}>
      <div className={styles['project-filters__header']}>
        <div className={styles['project-filters__title']}>
          <FilterList />
          <Typography variant="h6">Filters</Typography>
          {getActiveFiltersCount() > 0 && (
            <Chip size="small" label={getActiveFiltersCount()} color="primary" />
          )}
        </div>
        <div className={styles['project-filters__controls']}>
          <ToggleButton
            value="favorite"
            selected={filters.favoritesOnly}
            onChange={handleFavoriteToggle}
            className={clsx(styles['project-filters__favorite-toggle'], {
              [styles['project-filters__favorite-toggle--active']]: filters.favoritesOnly,
            })}
            size="small"
          >
            {filters.favoritesOnly ? <Star /> : <StarBorder />}
          </ToggleButton>
          {getActiveFiltersCount() > 0 && (
            <IconButton
              size="small"
              onClick={onClearFilters}
              className={styles['project-filters__clear-button']}
            >
              <Clear />
            </IconButton>
          )}
        </div>
      </div>

      <TextField
        className={styles['project-filters__search']}
        placeholder="Search projects..."
        value={filters.search}
        onChange={handleSearchChange}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <Search />
            </InputAdornment>
          ),
        }}
        size="small"
      />

      <div className={styles['project-filters__filters']}>
        <FormControl className={styles['project-filters__filter']} size="small">
          <InputLabel>Type</InputLabel>
          <Select
            value={filters.type || ''}
            label="Type"
            onChange={handleTypeChange}
            MenuProps={{
              PaperProps: {
                sx: {
                  backgroundColor: 'var(--mui-palette-background-paper)',
                  '& .MuiMenuItem-root': {
                    color: 'var(--mui-palette-text-primary)',
                    '&:hover': {
                      backgroundColor: 'var(--mui-palette-action-hover)',
                    },
                    '&.Mui-selected': {
                      backgroundColor: 'var(--mui-palette-action-selected)',
                      '&:hover': {
                        backgroundColor: 'var(--mui-palette-action-selected)',
                      },
                    },
                  },
                },
              },
            }}
          >
            <MenuItem value="">All</MenuItem>
            <MenuItem value="novel">Novel</MenuItem>
            <MenuItem value="short_story">Short Story</MenuItem>
            <MenuItem value="screenplay">Screenplay</MenuItem>
          </Select>
        </FormControl>

        <FormControl className={styles['project-filters__filter']} size="small">
          <InputLabel>Genre</InputLabel>
          <Select
            value={filters.genre || ''}
            label="Genre"
            onChange={handleGenreChange}
            MenuProps={{
              PaperProps: {
                sx: {
                  backgroundColor: 'var(--mui-palette-background-paper)',
                  '& .MuiMenuItem-root': {
                    color: 'var(--mui-palette-text-primary)',
                    '&:hover': {
                      backgroundColor: 'var(--mui-palette-action-hover)',
                    },
                    '&.Mui-selected': {
                      backgroundColor: 'var(--mui-palette-action-selected)',
                      '&:hover': {
                        backgroundColor: 'var(--mui-palette-action-selected)',
                      },
                    },
                  },
                },
              },
            }}
          >
            <MenuItem value="">All</MenuItem>
            {availableGenres.map(genre => (
              <MenuItem key={genre} value={genre}>
                {genre}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl
          className={clsx(
            styles['project-filters__filter'],
            styles['project-filters__filter--sort']
          )}
          size="small"
        >
          <InputLabel>Sort By</InputLabel>
          <Select
            value={filters.sortBy}
            label="Sort By"
            onChange={handleSortChange}
            startAdornment={
              <InputAdornment position="start">
                <Sort />
              </InputAdornment>
            }
            MenuProps={{
              PaperProps: {
                sx: {
                  backgroundColor: 'var(--mui-palette-background-paper)',
                  '& .MuiMenuItem-root': {
                    color: 'var(--mui-palette-text-primary)',
                    '&:hover': {
                      backgroundColor: 'var(--mui-palette-action-hover)',
                    },
                    '&.Mui-selected': {
                      backgroundColor: 'var(--mui-palette-action-selected)',
                      '&:hover': {
                        backgroundColor: 'var(--mui-palette-action-selected)',
                      },
                    },
                  },
                },
              },
            }}
          >
            <MenuItem value="title">Title</MenuItem>
            <MenuItem value="lastModified">Last Modified</MenuItem>
            <MenuItem value="progress">Progress</MenuItem>
            <MenuItem value="wordCount">Word Count</MenuItem>
          </Select>
        </FormControl>
      </div>

      {getActiveFiltersCount() > 0 && (
        <div className={styles['project-filters__active-filters']}>
          {filters.type && (
            <Chip
              label={`Type: ${filters.type}`}
              onDelete={() => onUpdateFilters({ ...filters, type: '' })}
              size="small"
              className={styles['project-filters__chip']}
            />
          )}
          {filters.genre && (
            <Chip
              label={`Genre: ${filters.genre}`}
              onDelete={() => onUpdateFilters({ ...filters, genre: '' })}
              size="small"
              className={styles['project-filters__chip']}
            />
          )}
          {filters.search && (
            <Chip
              label={`Search: ${filters.search}`}
              onDelete={() => onUpdateFilters({ ...filters, search: '' })}
              size="small"
              className={styles['project-filters__chip']}
            />
          )}
        </div>
      )}
    </Box>
  );
};
