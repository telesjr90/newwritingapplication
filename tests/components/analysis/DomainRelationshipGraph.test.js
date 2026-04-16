"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const react_2 = require("@testing-library/react");
const DomainRelationshipGraph_1 = require("../../../components/analysis/DomainRelationshipGraph");
const domain_1 = require("../../../types/domain");
// Mock ForceGraph2D as it's not compatible with Jest's DOM environment
jest.mock('react-force-graph', () => ({
    ForceGraph2D: () => <div data-testid="force-graph"/>
}));
describe('DomainRelationshipGraph', () => {
    const mockDomain = {
        id: 'domain-1',
        name: 'Core Domain',
        type: domain_1.DomainType.CORE,
        metrics: {
            stability: 0.8,
            complexity: 0.3,
            coverage: 0.9
        },
        relationships: [
            {
                targetId: 'domain-2',
                type: domain_1.RelationshipType.DEPENDS,
                strength: 0.7
            }
        ]
    };
    const mockRelatedDomains = [
        {
            id: 'domain-2',
            name: 'Supporting Domain',
            type: domain_1.DomainType.SUPPORTING,
            metrics: {
                stability: 0.7,
                complexity: 0.4,
                coverage: 0.8
            },
            relationships: []
        }
    ];
    const mockProps = {
        domain: mockDomain,
        relatedDomains: mockRelatedDomains,
        onNodeClick: jest.fn(),
        width: 800,
        height: 600
    };
    beforeEach(() => {
        jest.clearAllMocks();
    });
    it('renders the force graph', () => {
        (0, react_2.render)(<DomainRelationshipGraph_1.DomainRelationshipGraph {...mockProps}/>);
        expect(react_2.screen.getByTestId('force-graph')).toBeInTheDocument();
    });
    it('renders within a container with proper styling', () => {
        const { container } = (0, react_2.render)(<DomainRelationshipGraph_1.DomainRelationshipGraph {...mockProps}/>);
        const graphContainer = container.firstChild;
        expect(graphContainer.className).toContain('bg-white shadow rounded-lg p-4');
    });
    // Note: More detailed interaction tests would require a more sophisticated
    // mock of ForceGraph2D that exposes its internal methods and events
});
