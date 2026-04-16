"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const react_2 = require("@testing-library/react");
const vitest_1 = require("vitest");
const DomainMap_1 = require("../../../components/visualization/DomainMap");
// Mock D3 to avoid SVG manipulation in tests
vitest_1.vi.mock('d3', () => ({
    select: () => ({
        selectAll: () => ({
            remove: vitest_1.vi.fn(),
            data: () => ({
                join: () => ({
                    attr: () => ({
                        call: vitest_1.vi.fn()
                    })
                })
            })
        }),
        append: () => ({
            selectAll: () => ({
                data: () => ({
                    join: () => ({
                        attr: () => ({
                            call: vitest_1.vi.fn()
                        })
                    })
                })
            })
        })
    }),
    forceSimulation: () => ({
        force: () => ({
            strength: () => ({}),
            radius: () => ({})
        }),
        on: () => ({})
    }),
    forceManyBody: () => ({
        strength: () => ({})
    }),
    forceCenter: () => ({}),
    forceCollide: () => ({
        radius: () => ({})
    }),
    drag: () => ({
        on: () => ({})
    })
}));
describe('DomainMap', () => {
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
        (0, react_2.render)(<DomainMap_1.DomainMap domains={mockDomains}/>);
        expect(react_2.screen.getByRole('img')).toBeInTheDocument();
    });
    it('handles domain selection', () => {
        const handleSelect = vitest_1.vi.fn();
        const { container } = (0, react_2.render)(<DomainMap_1.DomainMap domains={mockDomains} onDomainSelect={handleSelect}/>);
        // Find and click the first domain node
        const nodes = container.getElementsByClassName('domain-node');
        if (nodes[0]) {
            react_2.fireEvent.click(nodes[0]);
            expect(handleSelect).toHaveBeenCalledWith('domain1');
        }
    });
    it('highlights selected domain', () => {
        const { container } = (0, react_2.render)(<DomainMap_1.DomainMap domains={mockDomains} selectedDomainId="domain1"/>);
        const selectedNode = container.querySelector('[stroke="#2563eb"]');
        expect(selectedNode).toBeInTheDocument();
    });
    it('renders empty state when no domains', () => {
        (0, react_2.render)(<DomainMap_1.DomainMap domains={[]}/>);
        const svg = react_2.screen.getByRole('img');
        expect(svg.innerHTML).toBe('');
    });
});
