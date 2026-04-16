import { Box, Tooltip, Typography, useTheme } from '@mui/material';
import { useCallback, useMemo } from 'react';
import { Character, Relationship } from '@/features/analysis/components/character/types';

interface CharacterRelationshipGraphProps {
  characters: Character[];
  relationships: Relationship[];
  selectedCharacterId?: string;
}

interface MatrixCell {
  source: Character;
  target: Character;
  relationship?: Relationship;
}

const CELL_SIZE = 40;
const LABEL_WIDTH = 120;

const CharacterRelationshipGraph = ({
  characters,
  relationships,
  selectedCharacterId,
}: CharacterRelationshipGraphProps) => {
  const theme = useTheme();

  // Create matrix data
  const matrix = useMemo(() => {
    const cells: MatrixCell[] = [];

    characters.forEach(source => {
      characters.forEach(target => {
        if (source.id !== target.id) {
          const relationship = relationships.find(
            rel =>
              (rel.source === source.id && rel.target === target.id) ||
              (rel.source === target.id && rel.target === source.id)
          );

          cells.push({
            source,
            target,
            relationship,
          });
        }
      });
    });

    return cells;
  }, [characters, relationships]);

  // Get color for relationship strength
  const getStrengthColor = useCallback(
    (strength: number) => {
      const opacity = Math.max(0.1, Math.min(1, strength / 10));
      return `${theme.palette.primary.main}${Math.round(opacity * 255)
        .toString(16)
        .padStart(2, '0')}`;
    },
    [theme]
  );

  // Get cell content
  const getCellContent = useCallback(
    (cell: MatrixCell) => {
      if (!cell.relationship) {return null;}

      return (
        <Tooltip
          title={
            <>
              <Typography variant="subtitle2">
                {cell.source.name} → {cell.target.name}
              </Typography>
              <Typography variant="body2">
                Type: {cell.relationship.type}
              </Typography>
              <Typography variant="body2">
                Strength: {cell.relationship.strength}
              </Typography>
              {cell.relationship.dynamics.map(dynamic => (
                <Typography key={dynamic} variant="body2">
                  • {dynamic}
                </Typography>
              ))}
            </>
          }
        >
          <Box
            sx={{
              width: CELL_SIZE,
              height: CELL_SIZE,
              backgroundColor: getStrengthColor(cell.relationship.strength),
              cursor: 'pointer',
              '&:hover': {
                opacity: 0.8,
              },
            }}
          />
        </Tooltip>
      );
    },
    [getStrengthColor]
  );

  const graphWidth = characters.length * CELL_SIZE + LABEL_WIDTH;
  const graphHeight = characters.length * CELL_SIZE + LABEL_WIDTH;

  return (
    <Box
      sx={{
        width: '100%',
        height: graphHeight,
        overflow: 'auto',
        position: 'relative',
      }}
    >
      {/* Column Labels */}
      <Box
        sx={{
          position: 'sticky',
          top: 0,
          left: LABEL_WIDTH,
          height: LABEL_WIDTH,
          display: 'flex',
          zIndex: 2,
          backgroundColor: theme.palette.background.paper,
        }}
      >
        {characters.map(char => (
          <Typography
            key={char.id}
            variant="body2"
            sx={{
              width: CELL_SIZE,
              padding: 0.5,
              transform: 'rotate(-45deg)',
              transformOrigin: 'bottom left',
              whiteSpace: 'nowrap',
              color:
                char.id === selectedCharacterId
                  ? theme.palette.primary.main
                  : 'inherit',
            }}
          >
            {char.name}
          </Typography>
        ))}
      </Box>

      {/* Row Labels and Matrix */}
      <Box sx={{ display: 'flex' }}>
        {/* Row Labels */}
        <Box
          sx={{
            position: 'sticky',
            left: 0,
            width: LABEL_WIDTH,
            zIndex: 1,
            backgroundColor: theme.palette.background.paper,
          }}
        >
          {characters.map(char => (
            <Typography
              key={char.id}
              variant="body2"
              sx={{
                height: CELL_SIZE,
                display: 'flex',
                alignItems: 'center',
                padding: 1,
                color:
                  char.id === selectedCharacterId
                    ? theme.palette.primary.main
                    : 'inherit',
              }}
            >
              {char.name}
            </Typography>
          ))}
        </Box>

        {/* Matrix */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: `repeat(${characters.length}, ${CELL_SIZE}px)`,
            gap: 1,
            padding: 1,
          }}
        >
          {matrix.map((cell, index) => (
            <Box key={index}>{getCellContent(cell)}</Box>
          ))}
        </Box>
      </Box>
    </Box>
  );
};

export default CharacterRelationshipGraph;
