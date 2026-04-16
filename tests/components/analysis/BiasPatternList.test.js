"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const react_2 = require("@testing-library/react");
const vitest_1 = require("vitest");
const BiasPatternList_1 = require("../../../components/analysis/BiasPatternList");
describe('BiasPatternList', () => {
    const mockPatterns = [
        {
            id: 'bias1',
            name: 'Confirmation Bias',
            category: 'confirmation',
            description: 'Tendency to search for information that confirms existing beliefs',
            impact: 0.85,
            mitigationStrategies: [
                'Actively seek contradictory evidence',
                'Use structured decision-making processes'
            ]
        },
        {
            id: 'bias2',
            name: 'Anchoring Bias',
            category: 'anchoring',
            description: 'Over-reliance on the first piece of information',
            impact: 0.65,
            mitigationStrategies: [
                'Consider multiple reference points',
                'Delay initial judgments'
            ]
        }
    ];
    it('renders bias patterns correctly', () => {
        (0, react_2.render)(<BiasPatternList_1.BiasPatternList patterns={mockPatterns}/>);
        expect(react_2.screen.getByText('Confirmation Bias')).toBeInTheDocument();
        expect(react_2.screen.getByText('Anchoring Bias')).toBeInTheDocument();
        expect(react_2.screen.getByText('confirmation')).toBeInTheDocument();
        expect(react_2.screen.getByText('anchoring')).toBeInTheDocument();
    });
    it('shows empty state when no patterns', () => {
        (0, react_2.render)(<BiasPatternList_1.BiasPatternList patterns={[]}/>);
        expect(react_2.screen.getByText('No bias patterns detected')).toBeInTheDocument();
    });
    it('handles pattern selection', () => {
        const handleSelect = vitest_1.vi.fn();
        (0, react_2.render)(<BiasPatternList_1.BiasPatternList patterns={mockPatterns} onPatternSelect={handleSelect}/>);
        react_2.fireEvent.click(react_2.screen.getByText('Confirmation Bias'));
        expect(handleSelect).toHaveBeenCalledWith('bias1');
    });
    it('highlights selected pattern', () => {
        const { container } = (0, react_2.render)(<BiasPatternList_1.BiasPatternList patterns={mockPatterns} selectedPatternId="bias1"/>);
        const selectedPattern = container.querySelector('.ring-2.ring-purple-500');
        expect(selectedPattern).toBeInTheDocument();
        expect(selectedPattern).toHaveTextContent('Confirmation Bias');
    });
    it('displays mitigation strategies', () => {
        (0, react_2.render)(<BiasPatternList_1.BiasPatternList patterns={mockPatterns}/>);
        expect(react_2.screen.getByText('Actively seek contradictory evidence')).toBeInTheDocument();
        expect(react_2.screen.getByText('Use structured decision-making processes')).toBeInTheDocument();
        expect(react_2.screen.getByText('Consider multiple reference points')).toBeInTheDocument();
        expect(react_2.screen.getByText('Delay initial judgments')).toBeInTheDocument();
    });
    it('applies impact colors correctly', () => {
        const { container } = (0, react_2.render)(<BiasPatternList_1.BiasPatternList patterns={mockPatterns}/>);
        // High impact (>= 0.8) should be purple
        expect(container.querySelector('.text-purple-600')).toBeInTheDocument();
        // Medium impact (>= 0.6) should be indigo
        expect(container.querySelector('.text-indigo-600')).toBeInTheDocument();
    });
    it('applies custom className', () => {
        const { container } = (0, react_2.render)(<BiasPatternList_1.BiasPatternList patterns={mockPatterns} className="custom-class"/>);
        expect(container.firstChild).toHaveClass('custom-class');
    });
});
