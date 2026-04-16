import {
  Box,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Typography,
} from '@mui/material';
import { Symbol } from '@/features/analysis/components/theme/types';

interface SymbolismAnalysisProps {
  symbols: symbol[];
  contexts: { symbol: string; contexts: string[] }[];
  selectedSymbol: symbol | null;
  onSelectSymbol: (symbol: symbol | null) => void;
}

const SymbolismAnalysis = ({
  symbols,
  contexts,
  selectedSymbol,
  onSelectSymbol,
}: SymbolismAnalysisProps) => {
  if (!symbols.length) {
    return (
      <Typography variant="body2" color="text.secondary" align="center">
        No symbols found
      </Typography>
    );
  }

  return (
    <Box>
      {/* Symbol List */}
      <List sx={{ width: '100%', bgcolor: 'background.paper' }}>
        {symbols.map(symbol => {
          const symbolContexts = contexts.find(c => c.symbol === symbol.name);
          const contextCount = symbolContexts?.contexts.length || 0;

          return (
            <ListItem key={symbol.id} disablePadding>
              <ListItemButton
                selected={symbol.id === selectedSymbol?.id}
                onClick={() => onSelectSymbol(symbol)}
              >
                <ListItemText
                  primary={symbol.name}
                  secondary={`${contextCount} appearances`}
                  primaryTypographyProps={{
                    variant: 'subtitle2',
                    fontWeight:
                      symbol.id === selectedSymbol?.id ? 'bold' : 'normal',
                  }}
                />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>

      {/* Selected Symbol Details */}
      {selectedSymbol && (
        <Box sx={{ mt: 3 }}>
          <Typography variant="subtitle1" gutterBottom>
            {selectedSymbol.name}
          </Typography>
          <Typography variant="body2" color="text.secondary" paragraph>
            {selectedSymbol.description}
          </Typography>

          {/* Symbol Meanings */}
          {selectedSymbol.meanings?.length > 0 && (
            <Box sx={{ mb: 3 }}>
              <Typography variant="subtitle2" gutterBottom>
                Symbolic Meanings
              </Typography>
              <List>
                {selectedSymbol.meanings.map((meaning, index) => (
                  <ListItem key={index}>
                    <ListItemText
                      secondary={meaning}
                      secondaryTypographyProps={{
                        variant: 'body2',
                        color: 'text.secondary',
                      }}
                    />
                  </ListItem>
                ))}
              </List>
            </Box>
          )}

          {/* Recent Contexts */}
          <Typography variant="subtitle2" gutterBottom>
            Recent Appearances
          </Typography>
          {contexts
            .find(c => c.symbol === selectedSymbol.name)
            ?.contexts.slice(0, 3)
            .map((context, index) => (
              <Box
                key={index}
                sx={{
                  mb: 2,
                  p: 2,
                  bgcolor: 'background.default',
                  borderRadius: 1,
                }}
              >
                <Typography variant="body2" color="text.secondary">
                  {context}
                </Typography>
              </Box>
            ))}

          {/* Related Themes */}
          {selectedSymbol.relatedThemes?.length > 0 && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="subtitle2" gutterBottom>
                Related Themes
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {selectedSymbol.relatedThemes.map((theme, index) => (
                  <Typography
                    key={index}
                    variant="body2"
                    color="text.secondary"
                    sx={{
                      '&:not(:last-child)::after': {
                        content: '", "',
                      },
                    }}
                  >
                    {theme}
                  </Typography>
                ))}
              </Box>
            </Box>
          )}
        </Box>
      )}
    </Box>
  );
};

export default SymbolismAnalysis;
