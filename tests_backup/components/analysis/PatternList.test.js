"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const react_2 = require("@testing-library/react");
const vitest_1 = require("vitest");
const PatternList_1 = require("../../../components/analysis/PatternList");
describe('PatternList', () => {
    const mockPatterns = [
        {
            id: 'pattern1',
            name: 'Cyclic Dependency',
            type: 'cyclic_dependency',
            description: 'A circular dependency between domains',
            confidence: 0.85,
            affected_domains: ['domain1', 'domain2', 'domain3', 'domain4']
        },
        {
            id: 'pattern2',
            name: 'Hub Pattern',
            type: 'hub',
            description: 'A domain with too many dependencies',
            confidence: 0.65,
            affected_domains: ['domain5', 'domain6']
        }
    ];
    it('renders patterns correctly', () => {
        (0, react_2.render)(<PatternList_1.PatternList patterns={mockPatterns}/>);
        expect(react_2.screen.getByText('Cyclic Dependency')).toBeInTheDocument();
        expect(react_2.screen.getByText('Hub Pattern')).toBeInTheDocument();
        expect(react_2.screen.getByText('85% confidence')).toBeInTheDocument();
        expect(react_2.screen.getByText('65% confidence')).toBeInTheDocument();
    });
    it('shows empty state when no patterns', () => {
        (0, react_2.render)(<PatternList_1.PatternList patterns={[]}/>);
        expect(react_2.screen.getByText('No patterns detected')).toBeInTheDocument();
    });
    it('handles pattern selection', () => {
        const handleSelect = vitest_1.vi.fn();
        (0, react_2.render)(<PatternList_1.PatternList patterns={mockPatterns} onPatternSelect={handleSelect}/>);
        react_2.fireEvent.click(react_2.screen.getByText('Cyclic Dependency'));
        expect(handleSelect).toHaveBeenCalledWith('pattern1');
    });
    it('highlights selected pattern', () => {
        const { container } = (0, react_2.render)(<PatternList_1.PatternList patterns={mockPatterns} selectedPatternId="pattern1"/>);
        const selectedPattern = container.querySelector('.ring-2.ring-blue-500');
        expect(selectedPattern).toBeInTheDocument();
        expect(selectedPattern).toHaveTextContent('Cyclic Dependency');
    });
    it('shows correct number of affected domains', () => {
        (0, react_2.render)(<PatternList_1.PatternList patterns={mockPatterns}/>);
        // First pattern has 4 domains, should show 3 + "+1 more"
        expect(react_2.screen.getByText('domain1')).toBeInTheDocument();
        expect(react_2.screen.getByText('domain2')).toBeInTheDocument();
        expect(react_2.screen.getByText('domain3')).toBeInTheDocument();
        expect(react_2.screen.getByText('+1 more')).toBeInTheDocument();
        // Second pattern has 2 domains, should show both
        expect(react_2.screen.getByText('domain5')).toBeInTheDocument();
        expect(react_2.screen.getByText('domain6')).toBeInTheDocument();
    });
    it('applies severity colors correctly', () => {
        const { container } = (0, react_2.render)(<PatternList_1.PatternList patterns={mockPatterns}/>);
        // High confidence (>= 0.8) should be red
        expect(container.querySelector('.text-red-600')).toBeInTheDocument();
        // Medium confidence (>= 0.6) should be yellow
        expect(container.querySelector('.text-yellow-600')).toBeInTheDocument();
    });
    it('applies custom className', () => {
        const { container } = (0, react_2.render)(<PatternList_1.PatternList patterns={mockPatterns} className="custom-class"/>);
        expect(container.firstChild).toHaveClass('custom-class');
    });
});
