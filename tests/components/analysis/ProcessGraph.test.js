"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const react_2 = require("@testing-library/react");
const vitest_1 = require("vitest");
const ProcessGraph_1 = require("../../../components/analysis/ProcessGraph");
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
                            })
                        })
                    })
                }),
                append: () => ({
                    attr: () => ({})
                })
            })
        })
    }),
    dagStratify: () => ({
        id: () => ({
            parentIds: () => ({})
        })
    }),
    sugiyama: () => ({
        size: () => ({
            nodeSize: () => ({
                layering: () => ({
                    decross: () => ({
                        coord: () => () => ({
                            nodes: [],
                            edges: []
                        })
                    })
                })
            })
        })
    }),
    layeringSimplex: () => ({}),
    decrossOpt: () => ({}),
    coordCenter: () => ({}),
    line: () => ({
        x: () => ({
            y: () => ({
                curve: () => ({})
            })
        })
    }),
    curveCatmullRom: {}
}));
describe('ProcessGraph', () => {
    const mockNodes = [
        {
            id: 'process1',
            name: 'Process 1',
            type: 'start',
            parentIds: [],
            attributes: {
                duration: 100,
                status: 'active'
            }
        },
        {
            id: 'process2',
            name: 'Process 2',
            type: 'task',
            parentIds: ['process1'],
            attributes: {
                duration: 200,
                status: 'pending'
            }
        }
    ];
    const mockEdges = [
        {
            source: 'process1',
            target: 'process2',
            type: 'flow'
        }
    ];
    it('renders process flow title', () => {
        (0, react_2.render)(<ProcessGraph_1.ProcessGraph nodes={mockNodes} edges={mockEdges}/>);
        expect(react_2.screen.getByText('Process Flow')).toBeInTheDocument();
    });
    it('renders svg element', () => {
        (0, react_2.render)(<ProcessGraph_1.ProcessGraph nodes={mockNodes} edges={mockEdges}/>);
        expect(react_2.screen.getByRole('img')).toBeInTheDocument();
    });
    it('handles node selection', () => {
        const handleSelect = vitest_1.vi.fn();
        const { container } = (0, react_2.render)(<ProcessGraph_1.ProcessGraph nodes={mockNodes} edges={mockEdges} onNodeSelect={handleSelect}/>);
        // Find and click a node
        const nodes = container.querySelectorAll('rect');
        if (nodes[0]) {
            react_2.fireEvent.click(nodes[0]);
            expect(handleSelect).toHaveBeenCalled();
        }
    });
    it('highlights selected node', () => {
        const { container } = (0, react_2.render)(<ProcessGraph_1.ProcessGraph nodes={mockNodes} edges={mockEdges} selectedNodeId="process1"/>);
        const selectedNode = container.querySelector('[stroke="#2563eb"]');
        expect(selectedNode).toBeInTheDocument();
    });
    it('renders empty state when no nodes', () => {
        (0, react_2.render)(<ProcessGraph_1.ProcessGraph nodes={[]} edges={[]}/>);
        const svg = react_2.screen.getByRole('img');
        expect(svg.innerHTML).toBe('');
    });
    it('applies custom className', () => {
        const { container } = (0, react_2.render)(<ProcessGraph_1.ProcessGraph nodes={mockNodes} edges={mockEdges} className="custom-class"/>);
        expect(container.firstChild).toHaveClass('custom-class');
    });
});
