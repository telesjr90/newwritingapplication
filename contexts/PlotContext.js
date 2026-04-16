"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PlotProvider = PlotProvider;
exports.usePlot = usePlot;
const react_1 = require("react");
const PlotContext = (0, react_1.createContext)(undefined);
function PlotProvider({ children }) {
    const [plotPoints, setPlotPoints] = (0, react_1.useState)([]);
    const addPlotPoint = (0, react_1.useCallback)((plotPoint) => {
        setPlotPoints(prev => [...prev, plotPoint]);
    }, []);
    const updatePlotPoint = (0, react_1.useCallback)((plotPointId, plotPoint) => {
        setPlotPoints(prev => prev.map(p => p.id === plotPointId ? plotPoint : p));
    }, []);
    const deletePlotPoint = (0, react_1.useCallback)((plotPointId) => {
        setPlotPoints(prev => prev.filter(p => p.id !== plotPointId));
    }, []);
    const connectCharacterToPlot = (0, react_1.useCallback)((connection) => {
        setPlotPoints(prev => prev.map(p => {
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
        }));
    }, []);
    const getPlotPointsForCharacter = (0, react_1.useCallback)((characterId) => {
        return plotPoints.filter(p => p.characterConnections.some(c => c.characterId === characterId));
    }, [plotPoints]);
    return (<PlotContext.Provider value={{
            plotPoints,
            addPlotPoint,
            updatePlotPoint,
            deletePlotPoint,
            connectCharacterToPlot,
            getPlotPointsForCharacter
        }}>
      {children}
    </PlotContext.Provider>);
}
function usePlot() {
    const context = (0, react_1.useContext)(PlotContext);
    if (context === undefined) {
        throw new Error('usePlot must be used within a PlotProvider');
    }
    return context;
}
