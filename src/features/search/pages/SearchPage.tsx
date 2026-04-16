import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  LinearProgress,
  TextField,
  Typography,
} from '@mui/material';
import React from 'react';
import styles from './SearchPage.module.scss';

interface SearchResult {
  id: string;
  type: 'character' | 'location' | 'scene' | 'plotPoint';
  title: string;
  description: string;
  relevance: number;
}

export const SearchPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = React.useState('');
  const [results, setResults] = React.useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = React.useState(false);

  const handleSearch = async (): Promise<void> => {
    setIsSearching(true);
    // TODO: Implement actual search logic using projectId
    const mockResults: SearchResult[] = [
      {
        id: '1',
        type: 'character',
        title: 'Main Character',
        description: 'The protagonist of the story',
        relevance: 0.95,
      },
      {
        id: '2',
        type: 'location',
        title: 'Story Setting',
        description: 'The primary location',
        relevance: 0.85,
      },
    ];

    setTimeout(() => {
      setResults(mockResults);
      setIsSearching(false);
    }, 500);
  };

  return (
    <div className={styles.searchPage}>
      <Card>
        <CardContent>
          <Typography variant="h4" gutterBottom>
            Search Project
          </Typography>
          <Box className={styles.searchContainer} sx={{ mb: 3 }}>
            <TextField
              fullWidth
              value={searchQuery}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
              placeholder="Search characters, locations, scenes..."
              variant="outlined"
              sx={{ mr: 2 }}
            />
            <Button
              variant="contained"
              color="primary"
              onClick={handleSearch}
              disabled={isSearching}
            >
              Search
            </Button>
          </Box>
          {isSearching && <LinearProgress sx={{ mb: 2 }} />}
          <div className={styles.results}>
            {results.map(result => (
              <Card key={result.id} variant="outlined" sx={{ mb: 2 }}>
                <CardContent>
                  <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                    <Typography variant="h6">{result.title}</Typography>
                    <Chip label={result.type} color="primary" variant="outlined" size="small" />
                  </Box>
                  <Typography variant="body1" paragraph>
                    {result.description}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    Relevance: {(result.relevance * 100).toFixed(0)}%
                  </Typography>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SearchPage;
