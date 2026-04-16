"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const react_2 = require("@testing-library/react");
const vitest_1 = require("vitest");
const DomainRelationships_1 = require("../../../components/visualization/DomainRelationships");
// Mock D3 to avoid SVG manipulation in tests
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
            attr: () => ({
                selectAll: () => ({
                    data: () => ({
                        join: () => ({
                            attr: () => ({
                                on: () => ({})
                            })
                        })
                    })
                })
            })
        })
    }),
    tree: () => ({
        size: () => ({
            nodeSize: () => ({})
        })
    }),
    hierarchy: () => ({
        descendants: () => [],
        links: () => []
    }),
    linkHorizontal: () => ({
        x: () => () => '',
        y: () => () => ''
    })
}));
describe('DomainRelationships', () => {
    const mockDomains = [
        {
            id: 'domain1',
            name: 'Domain 1',
            type: 'entity',
            attributes: {
                complexity: 0.5,
                stability: 0.8,
                importance: 0.7,
                maturity: 0.6
            },
            relationships: [
                { targetId: 'domain2', type: 'depends' }
            ]
        },
        {
            id: 'domain2',
            name: 'Domain 2',
            type: 'entity',
            attributes: {
                complexity: 0.3,
                stability: 0.9,
                importance: 0.6,
                maturity: 0.8
            },
            relationships: []
        }
    ];
    it('renders svg element', () => {
        (0, react_2.render)(<DomainRelationships_1.DomainRelationships domains={mockDomains}/>);
        expect(react_2.screen.getByRole('img')).toBeInTheDocument();
    });
    it('handles domain selection', () => {
        const handleSelect = vitest_1.vi.fn();
        const { container } = (0, react_2.render)(<DomainRelationships_1.DomainRelationships domains={mockDomains} onDomainSelect={handleSelect}/>);
        // Find and click a node
        const nodes = container.querySelectorAll('circle');
        if (nodes[0]) {
            react_2.fireEvent.click(nodes[0]);
            expect(handleSelect).toHaveBeenCalled();
        }
    });
    it('highlights selected domain', () => {
        const { container } = (0, react_2.render)(<DomainRelationships_1.DomainRelationships domains={mockDomains} selectedDomainId="domain1"/>);
        const selectedNode = container.querySelector('[stroke="#2563eb"]');
        expect(selectedNode).toBeInTheDocument();
    });
    it('renders empty state when no domains', () => {
        (0, react_2.render)(<DomainRelationships_1.DomainRelationships domains={[]}/>);
        const svg = react_2.screen.getByRole('img');
        expect(svg.innerHTML).toBe('');
    });
});
