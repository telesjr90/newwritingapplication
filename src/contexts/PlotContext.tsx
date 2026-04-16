import { createContext, useContext, useState, useCallback } from 'react';
import type { ReactNode } from 'react';
import { PlotPoint, CharacterPlotConnection } from '../types/plot';

interface PlotContextType {
  plotPoints: PlotPoint[];
  addPlotPoint: (plotPoint: PlotPoint) => void;
  updatePlotPoint: (plotPointId: string, plotPoint: PlotPoint) => void;
  deletePlotPoint: (plotPointId: string) => void;
  connectCharacterToPlot: (connection: CharacterPlotConnection) => void;
  getPlotPointsForCharacter: (characterId: string) => PlotPoint[];
}

const PlotContext = createContext<PlotContextType | undefined>(undefined);

export function PlotProvider({ children }: { children: ReactNode }) {
  const [plotPoints, setPlotPoints] = useState<PlotPoint[]>([]);

  const addPlotPoint = useCallback((plotPoint: PlotPoint) => {
    setPlotPoints(prev => [...prev, plotPoint]);
  }, []);

  const updatePlotPoint = useCallback((plotPointId: string, plotPoint: PlotPoint) => {
    setPlotPoints(prev => 
      prev.map(p => p.id === plotPointId ? plotPoint : p)
    );
  }, []);

  const deletePlotPoint = useCallback((plotPointId: string) => {
    setPlotPoints(prev => prev.filter(p => p.id !== plotPointId));
  }, []);

  const connectCharacterToPlot = useCallback((connection: CharacterPlotConnection) => {
    setPlotPoints(prev => 
      prev.map(p => {
        if (p.id === connection.plotPointId) {
          return {
            ...p,
            characterConnections: [
              ...p.characterConnections.filter(c => c.characterId !== connection.characterId),
              {
                characterId: connection.characterId,
                impact: connection.impact,
                description: connection.description
              }
            ]
          };
        }
        return p;
      })
    );
  }, []);

  const getPlotPointsForCharacter = useCallback((characterId: string) => {
    return plotPoints.filter(p => 
      p.characterConnections.some(c => c.characterId === characterId)
    );
  }, [plotPoints]);

  return (
    <PlotContext.Provider value={{
      plotPoints,
      addPlotPoint,
      updatePlotPoint,
      deletePlotPoint,
      connectCharacterToPlot,
      getPlotPointsForCharacter
    }}>
      {children}
    </PlotContext.Provider>
  );
}

export function usePlot() {
  const context = useContext(PlotContext);
  if (context === undefined) {
    throw new Error('usePlot must be used within a PlotProvider');
  }
  return context;
} 