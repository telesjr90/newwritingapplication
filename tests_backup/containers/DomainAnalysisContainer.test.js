"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const react_2 = require("@testing-library/react");
const vitest_1 = require("vitest");
const DomainAnalysisContainer_1 = require("../../containers/DomainAnalysisContainer");
const domainPatternDetection_1 = require("../../services/domainPatternDetection");
// Mock the service
vitest_1.vi.mock('../../services/domainPatternDetection', () => ({
    analyzeDomainPatterns: vitest_1.vi.fn().mockReturnValue([
        {
            id: 'pattern1',
            name: 'Test Pattern',
            type: 'structural',
            description: 'A test pattern',
            confidence: 0.8,
            affected_domains: ['domain1', 'domain2']
        }
    ])
}));
// Mock D3 for visualization components
vitest_1.vi.mock('d3', () => ({
    select: () => ({
        selectAll: () => ({
            remove: vitest_1.vi.fn(),
            data: () => ({
                join: () => ({
                    attr: () => ({
                        on: () => ({})
                    })
                })
            })
        }),
        append: () => ({
            attr: () => ({})
        })
    }),
    forceSimulation: () => ({
        force: () => ({})
    })
}));
describe('DomainAnalysisContainer', () => {
    const mockInitialData = {
        domains: [
            {
                id: 'domain1',
                name: 'Domain 1',
                type: 'entity',
                attributes: {
                    complexity: 0.5,
                    stability: 0.8
                },
                relationships: [],
                metrics: {
                    stability: 0.8,
                    cohesion: 0.7,
                    coupling: 0.3,
                    complexity: 0.4,
                    coverage: 0.9
                }
            },
            {
                id: 'domain2',
                name: 'Domain 2',
                type: 'entity',
                attributes: {
                    complexity: 0.3,
                    stability: 0.9
                },
                relationships: [],
                metrics: {
                    stability: 0.9,
                    cohesion: 0.8,
                    coupling: 0.2,
                    complexity: 0.3,
                    coverage: 0.95
                }
            }
        ],
        processes: [
            {
                id: 'process1',
                name: 'Process 1',
                type: 'task',
                parentIds: []
            }
        ],
        processEdges: [
            {
                source: 'process1',
                target: 'process2',
                type: 'flow'
            }
        ],
        beliefs: [
            {
                id: 'belief1',
                name: 'Belief 1',
                type: 'core',
                certainty: 0.8,
                influence: 0.7
            }
        ],
        beliefEdges: [
            {
                source: 'belief1',
                target: 'belief2',
                strength: 0.6
            }
        ]
    };
    it('renders all visualization components', () => {
        (0, react_2.render)(<DomainAnalysisContainer_1.DomainAnalysisContainer initialData={mockInitialData}/>);
        // Check for component titles
        expect(react_2.screen.getByText('System Health Overview')).toBeInTheDocument();
        expect(react_2.screen.getByText('Cognitive Health Metrics')).toBeInTheDocument();
        expect(react_2.screen.getByText('Detected Patterns')).toBeInTheDocument();
        expect(react_2.screen.getByText('Cognitive Bias Patterns')).toBeInTheDocument();
        expect(react_2.screen.getByText('Process Flow')).toBeInTheDocument();
        expect(react_2.screen.getByText('Belief Network')).toBeInTheDocument();
    });
    it('handles domain selection', () => {
        (0, react_2.render)(<DomainAnalysisContainer_1.DomainAnalysisContainer initialData={mockInitialData}/>);
        // Find and click a domain
        const domainElement = react_2.screen.getByText('Domain 1');
        react_2.fireEvent.click(domainElement);
        // Check if metrics are updated
        expect(react_2.screen.getByText('80%')).toBeInTheDocument(); // Stability
        expect(react_2.screen.getByText('70%')).toBeInTheDocument(); // Cohesion
    });
    it('handles pattern selection', () => {
        (0, react_2.render)(<DomainAnalysisContainer_1.DomainAnalysisContainer initialData={mockInitialData}/>);
        // Find and click a pattern
        const patternElement = react_2.screen.getByText('Test Pattern');
        react_2.fireEvent.click(patternElement);
        // Check if related domain is highlighted
        const selectedDomain = react_2.screen.getByText('Domain 1');
        expect(selectedDomain.parentElement).toHaveClass('ring-2');
    });
    it('analyzes patterns on domain changes', () => {
        (0, react_2.render)(<DomainAnalysisContainer_1.DomainAnalysisContainer initialData={mockInitialData}/>);
        expect(domainPatternDetection_1.analyzeDomainPatterns).toHaveBeenCalledWith(mockInitialData.domains);
    });
    it('applies custom className', () => {
        const { container } = (0, react_2.render)(<DomainAnalysisContainer_1.DomainAnalysisContainer initialData={mockInitialData} className="custom-class"/>);
        expect(container.firstChild).toHaveClass('custom-class');
    });
    it('handles empty initial data', () => {
        (0, react_2.render)(<DomainAnalysisContainer_1.DomainAnalysisContainer />);
        // Should render empty states
        expect(react_2.screen.getByText('No patterns detected')).toBeInTheDocument();
        expect(react_2.screen.getByText('No bias patterns detected')).toBeInTheDocument();
    });
});
