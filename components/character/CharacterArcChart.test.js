"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = require("@testing-library/react");
const CharacterArcChart_1 = require("./CharacterArcChart");
const PlotContext_1 = require("../../contexts/PlotContext");
const mockArc = {
    id: '1',
    characterId: '1',
    name: 'John Doe',
    arcPoints: [
        {
            id: '1',
            position: 0,
            development: 0,
            description: 'Starting point',
            relatedPlotPoints: []
        },
        {
            id: '2',
            position: 50,
            development: 2,
            description: 'Character growth',
            relatedPlotPoints: ['plot1']
        },
        {
            id: '3',
            position: 100,
            development: 4,
            description: 'Character transformation',
            relatedPlotPoints: ['plot2']
        }
    ],
    traits: [],
    plotConnections: []
};
const mockPlotPoints = [
    {
        id: 'plot1',
        title: 'Major Challenge',
        description: 'Character faces a difficult decision',
        position: 50,
        impact: 4,
        type: 'major',
        characterConnections: [{
                characterId: '1',
                impact: 3,
                description: 'Forces character to grow'
            }]
    },
    {
        id: 'plot2',
        title: 'Resolution',
        description: 'Character overcomes challenge',
        position: 100,
        impact: 5,
        type: 'major',
        characterConnections: [{
                characterId: '1',
                impact: 4,
                description: 'Complete transformation'
            }]
    }
];
const mockUsePlot = {
    plotPoints: mockPlotPoints,
    getPlotPointsForCharacter: (characterId) => mockPlotPoints.filter(p => p.characterConnections.some(c => c.characterId === characterId)),
    addPlotPoint: jest.fn(),
    updatePlotPoint: jest.fn(),
    deletePlotPoint: jest.fn(),
    connectCharacterToPlot: jest.fn()
};
jest.mock('../../contexts/PlotContext', () => ({
    usePlot: () => mockUsePlot
}));
describe('CharacterArcChart', () => {
    it('renders character arc chart with plot points', () => {
        (0, react_1.render)(<PlotContext_1.PlotProvider>
        <CharacterArcChart_1.CharacterArcChart arc={mockArc}/>
      </PlotContext_1.PlotProvider>);
        expect(react_1.screen.getByText('Character Arc')).toBeInTheDocument();
        expect(react_1.screen.getByText('Plot Points')).toBeInTheDocument();
        expect(react_1.screen.getByText('Major Challenge')).toBeInTheDocument();
        expect(react_1.screen.getByText('Resolution')).toBeInTheDocument();
    });
    it('displays plot point impacts correctly', () => {
        (0, react_1.render)(<PlotContext_1.PlotProvider>
        <CharacterArcChart_1.CharacterArcChart arc={mockArc}/>
      </PlotContext_1.PlotProvider>);
        expect(react_1.screen.getByText('(+3)')).toBeInTheDocument();
        expect(react_1.screen.getByText('(+4)')).toBeInTheDocument();
    });
    it('shows development points on the chart', () => {
        (0, react_1.render)(<PlotContext_1.PlotProvider>
        <CharacterArcChart_1.CharacterArcChart arc={mockArc}/>
      </PlotContext_1.PlotProvider>);
        const canvas = react_1.screen.getByRole('img');
        expect(canvas).toBeInTheDocument();
    });
});
