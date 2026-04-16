"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const react_2 = require("@testing-library/react");
const DomainAnalysisToolbar_1 = require("../../../components/analysis/DomainAnalysisToolbar");
const domain_1 = require("../../../types/domain");
describe('DomainAnalysisToolbar', () => {
    const mockProps = {
        onTypeFilter: jest.fn(),
        onMetricFilter: jest.fn(),
        onSearch: jest.fn(),
        onExport: jest.fn(),
        selectedTypes: [domain_1.DomainType.CORE],
        isLoading: false
    };
    beforeEach(() => {
        jest.clearAllMocks();
    });
    it('renders all domain type filters', () => {
        (0, react_2.render)(<DomainAnalysisToolbar_1.DomainAnalysisToolbar {...mockProps}/>);
        Object.values(domain_1.DomainType).forEach(type => {
            expect(react_2.screen.getByLabelText(type, { exact: false })).toBeInTheDocument();
        });
    });
    it('handles type filter changes', () => {
        (0, react_2.render)(<DomainAnalysisToolbar_1.DomainAnalysisToolbar {...mockProps}/>);
        react_2.fireEvent.click(react_2.screen.getByLabelText('supporting', { exact: false }));
        expect(mockProps.onTypeFilter).toHaveBeenCalledWith([domain_1.DomainType.CORE, domain_1.DomainType.SUPPORTING]);
        react_2.fireEvent.click(react_2.screen.getByLabelText('core', { exact: false }));
        expect(mockProps.onTypeFilter).toHaveBeenCalledWith([]);
    });
    it('handles metric filter changes', () => {
        (0, react_2.render)(<DomainAnalysisToolbar_1.DomainAnalysisToolbar {...mockProps}/>);
        react_2.fireEvent.change(react_2.screen.getByPlaceholderText('Min'), {
            target: { name: 'stability-min', value: '0.5' }
        });
        expect(mockProps.onMetricFilter).toHaveBeenCalledWith('stability', 0.5, 1);
        react_2.fireEvent.change(react_2.screen.getByPlaceholderText('Max'), {
            target: { name: 'stability-max', value: '0.8' }
        });
        expect(mockProps.onMetricFilter).toHaveBeenCalledWith('stability', 0, 0.8);
    });
    it('handles search input changes', () => {
        (0, react_2.render)(<DomainAnalysisToolbar_1.DomainAnalysisToolbar {...mockProps}/>);
        react_2.fireEvent.change(react_2.screen.getByPlaceholderText('Search domains...'), {
            target: { value: 'test' }
        });
        expect(mockProps.onSearch).toHaveBeenCalledWith('test');
    });
    it('handles export button click', () => {
        (0, react_2.render)(<DomainAnalysisToolbar_1.DomainAnalysisToolbar {...mockProps}/>);
        react_2.fireEvent.click(react_2.screen.getByText('Export Analysis'));
        expect(mockProps.onExport).toHaveBeenCalled();
    });
    it('disables controls when loading', () => {
        (0, react_2.render)(<DomainAnalysisToolbar_1.DomainAnalysisToolbar {...mockProps} isLoading={true}/>);
        expect(react_2.screen.getByPlaceholderText('Search domains...')).toBeDisabled();
        expect(react_2.screen.getByText('Export Analysis')).toBeDisabled();
        expect(react_2.screen.getByLabelText('core', { exact: false })).toBeDisabled();
        expect(react_2.screen.getByPlaceholderText('Min')).toBeDisabled();
        expect(react_2.screen.getByPlaceholderText('Max')).toBeDisabled();
    });
});
