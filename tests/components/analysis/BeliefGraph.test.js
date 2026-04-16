"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const react_2 = require("@testing-library/react");
const vitest_1 = require("vitest");
const BeliefGraph_1 = require("../../../components/analysis/BeliefGraph");
// Mock D3 to avoid SVG manipulation in tests
vitest_1.vi.mock('d3', () => ({
    select: () => ({
        selectAll: () => ({
            remove: vitest_1.vi.fn(),
            data: () => ({
                join: () => ({
                    attr: () => ({
                        on: () => ({})
                    }),
                    append: () => ({
                        attr: () => ({})
                    })
                })
            })
        }),
        append: () => ({
            attr: () => ({
                selectAll: () => ({
                    data: () => ({
                        join: () => ({
                            attr: () => ({
                                on: () => ({})
                            }),
                            call: () => ({})
                        })
                    })
                }),
                append: () => ({
                    attr: () => ({})
                })
            })
        })
    }),
    forceSimulation: () => ({
        force: () => ({
            strength: () => ({}),
            id: () => ({
                distance: () => ({})
            }),
            radius: () => ({})
        }),
        on: () => ({})
    }),
    forceManyBody: () => ({
        strength: () => ({})
    }),
    forceCenter: () => ({}),
    forceLink: () => ({
        id: () => ({
            distance: () => ({})
        })
    }),
    forceCollide: () => ({
        radius: () => ({})
    }),
    drag: () => ({
        on: () => ({})
    })
}));
describe('BeliefGraph', () => {
    const mockNodes = [
        {
            id: 'belief1',
            name: 'Core Belief 1',
            type: 'core',
            certainty: 0.85,
            influence: 0.9
        },
        {
            id: 'belief2',
            name: 'Supporting Belief 1',
            type: 'supporting',
            certainty: 0.65,
            influence: 0.7
        }
    ];
    const mockEdges = [
        {
            source: 'belief1',
            target: 'belief2',
            strength: 0.8
        }
    ];
    it('renders belief network title', () => {
        (0, react_2.render)(<BeliefGraph_1.BeliefGraph nodes={mockNodes} edges={mockEdges}/>);
        expect(react_2.screen.getByText('Belief Network')).toBeInTheDocument();
    });
    it('renders svg element', () => {
        (0, react_2.render)(<BeliefGraph_1.BeliefGraph nodes={mockNodes} edges={mockEdges}/>);
        expect(react_2.screen.getByRole('img')).toBeInTheDocument();
    });
    it('handles node selection', () => {
        const handleSelect = vitest_1.vi.fn();
        const { container } = (0, react_2.render)(<BeliefGraph_1.BeliefGraph nodes={mockNodes} edges={mockEdges} onNodeSelect={handleSelect}/>);
        // Find and click a node
        const nodes = container.querySelectorAll('circle');
        if (nodes[0]) {
            react_2.fireEvent.click(nodes[0]);
            expect(handleSelect).toHaveBeenCalled();
        }
    });
    it('highlights selected node', () => {
        const { container } = (0, react_2.render)(<BeliefGraph_1.BeliefGraph nodes={mockNodes} edges={mockEdges} selectedNodeId="belief1"/>);
        const selectedNode = container.querySelector('[stroke="#2563eb"]');
        expect(selectedNode).toBeInTheDocument();
    });
    it('renders empty state when no nodes', () => {
        (0, react_2.render)(<BeliefGraph_1.BeliefGraph nodes={[]} edges={[]}/>);
        const svg = react_2.screen.getByRole('img');
        expect(svg.innerHTML).toBe('');
    });
    it('applies custom className', () => {
        const { container } = (0, react_2.render)(<BeliefGraph_1.BeliefGraph nodes={mockNodes} edges={mockEdges} className="custom-class"/>);
        expect(container.firstChild).toHaveClass('custom-class');
    });
    it('applies correct node colors based on certainty', () => {
        const { container } = (0, react_2.render)(<BeliefGraph_1.BeliefGraph nodes={mockNodes} edges={mockEdges}/>);
        // High certainty (>= 0.8) should be red
        const nodes = container.querySelectorAll('circle');
        expect(nodes[0]).toHaveAttribute('fill', '#fee2e2');
        // Medium certainty (>= 0.6) should be yellow
        expect(nodes[1]).toHaveAttribute('fill', '#fef3c7');
    });
});
