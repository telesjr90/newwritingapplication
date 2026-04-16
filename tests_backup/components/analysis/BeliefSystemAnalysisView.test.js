"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const test_utils_1 = require("../../../tests/test-utils");
const BeliefSystemAnalysisView_1 = require("../../../components/analysis/BeliefSystemAnalysisView");
const mockBeliefSystem = {
    hierarchy: {
        core: {
            fundamentalBeliefs: [
                { id: '1', content: 'Core Belief 1', strength: 0.8 }
            ],
            weight: 0.9,
            stability: 0.7
        },
        supporting: {
            beliefs: [
                { id: '2', content: 'Supporting Belief 1', strength: 0.6 }
            ],
            connections: [
                { sourceId: '1', targetId: '2', strength: 0.7 }
            ],
            flexibility: 0.4
        }
    },
    networks: [{
            nodes: [
                { id: '1', type: 'core', content: 'Network Node 1', strength: 0.8 }
            ],
            edges: [{ source: '1', target: '2', strength: 0.5 }],
            metrics: {
                density: 0.5,
                centrality: new Map([['1', 0.8]]),
                stability: 0.7
            }
        }],
    conflicts: [{
            id: '1',
            beliefs: ['1', '2'],
            intensity: 0.8,
            resolution: 'pending'
        }],
    values: {
        core: ['truth', 'justice'],
        hierarchy: ['primary', 'secondary'],
        alignment: {
            beliefAlignment: 0.8,
            behaviorAlignment: 0.7,
            decisionAlignment: 0.9
        }
    }
};
// Mock the useBeliefSystem hook
vi.mock('../../../contexts/AnalysisContext', () => ({
    useBeliefSystem: () => ({
        beliefSystem: mockBeliefSystem,
        loading: false,
        error: null,
        updateBeliefSystem: vi.fn()
    })
}));
describe('BeliefSystemAnalysisView', () => {
    it('renders loading state', () => {
        vi.spyOn(require('../../../contexts/AnalysisContext'), 'useBeliefSystem')
            .mockImplementation(() => ({
            beliefSystem: null,
            loading: true,
            error: null,
            updateBeliefSystem: vi.fn()
        }));
        (0, test_utils_1.render)(<BeliefSystemAnalysisView_1.BeliefSystemAnalysisView />);
        expect(test_utils_1.screen.getByRole('progressbar')).toBeInTheDocument();
    });
    it('renders error state', () => {
        const error = new Error('Test error');
        vi.spyOn(require('../../../contexts/AnalysisContext'), 'useBeliefSystem')
            .mockImplementation(() => ({
            beliefSystem: null,
            loading: false,
            error,
            updateBeliefSystem: vi.fn()
        }));
        (0, test_utils_1.render)(<BeliefSystemAnalysisView_1.BeliefSystemAnalysisView />);
        expect(test_utils_1.screen.getByText('Test error')).toBeInTheDocument();
    });
    describe('BeliefHierarchySection', () => {
        it('renders core beliefs correctly', () => {
            (0, test_utils_1.render)(<BeliefSystemAnalysisView_1.BeliefSystemAnalysisView />);
            expect(test_utils_1.screen.getByText('Core Belief 1')).toBeInTheDocument();
            expect(test_utils_1.screen.getByText('Strength: 0.8')).toBeInTheDocument();
        });
        it('renders supporting beliefs correctly', () => {
            (0, test_utils_1.render)(<BeliefSystemAnalysisView_1.BeliefSystemAnalysisView />);
            expect(test_utils_1.screen.getByText('Supporting Belief 1')).toBeInTheDocument();
            expect(test_utils_1.screen.getByText('Strength: 0.6')).toBeInTheDocument();
        });
    });
    describe('BeliefNetworkSection', () => {
        it('renders network metrics correctly', () => {
            (0, test_utils_1.render)(<BeliefSystemAnalysisView_1.BeliefSystemAnalysisView />);
            expect(test_utils_1.screen.getByText('Density: 0.5')).toBeInTheDocument();
            expect(test_utils_1.screen.getByText('Stability: 0.7')).toBeInTheDocument();
        });
        it('renders network nodes with correct styling', () => {
            (0, test_utils_1.render)(<BeliefSystemAnalysisView_1.BeliefSystemAnalysisView />);
            const node = test_utils_1.screen.getByText('Network Node 1');
            const nodeContainer = node.parentElement;
            expect(nodeContainer).toHaveClass('text-sm');
            expect(nodeContainer?.querySelector('.bg-blue-500')).toBeInTheDocument();
        });
    });
    describe('ConflictsSection', () => {
        it('renders conflict details correctly', () => {
            (0, test_utils_1.render)(<BeliefSystemAnalysisView_1.BeliefSystemAnalysisView />);
            expect(test_utils_1.screen.getByText('Intensity: 0.8')).toBeInTheDocument();
            expect(test_utils_1.screen.getByText('1 ↔ 2')).toBeInTheDocument();
        });
        it('applies correct status styling', () => {
            (0, test_utils_1.render)(<BeliefSystemAnalysisView_1.BeliefSystemAnalysisView />);
            const status = test_utils_1.screen.getByText('pending');
            expect(status).toHaveClass('bg-yellow-100', 'text-yellow-800');
        });
    });
    describe('ValueSystemSection', () => {
        it('renders core values correctly', () => {
            (0, test_utils_1.render)(<BeliefSystemAnalysisView_1.BeliefSystemAnalysisView />);
            expect(test_utils_1.screen.getByText('truth')).toBeInTheDocument();
            expect(test_utils_1.screen.getByText('justice')).toBeInTheDocument();
        });
        it('renders value hierarchy correctly', () => {
            (0, test_utils_1.render)(<BeliefSystemAnalysisView_1.BeliefSystemAnalysisView />);
            expect(test_utils_1.screen.getByText('#1')).toBeInTheDocument();
            expect(test_utils_1.screen.getByText('primary')).toBeInTheDocument();
        });
        it('renders alignment metrics with correct formatting', () => {
            (0, test_utils_1.render)(<BeliefSystemAnalysisView_1.BeliefSystemAnalysisView />);
            const metrics = test_utils_1.screen.getAllByText(/\d+%/);
            expect(metrics).toHaveLength(3);
            expect(metrics[0]).toHaveTextContent('80%');
        });
    });
    describe('Update handlers', () => {
        it('calls updateBeliefSystem with correct parameters', () => {
            const mockUpdate = vi.fn();
            vi.spyOn(require('../../../contexts/AnalysisContext'), 'useBeliefSystem')
                .mockImplementation(() => ({
                beliefSystem: mockBeliefSystem,
                loading: false,
                error: null,
                updateBeliefSystem: mockUpdate
            }));
            (0, test_utils_1.render)(<BeliefSystemAnalysisView_1.BeliefSystemAnalysisView />);
            // Simulate an update (you might need to add buttons/handlers in the component)
            const updateButton = test_utils_1.screen.getByRole('button', { name: /update/i });
            test_utils_1.fireEvent.click(updateButton);
            expect(mockUpdate).toHaveBeenCalledWith(expect.any(Object));
        });
    });
});
