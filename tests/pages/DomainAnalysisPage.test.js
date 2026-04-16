"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const react_2 = require("@testing-library/react");
const vitest_1 = require("vitest");
const DomainAnalysisPage_1 = require("../../pages/DomainAnalysisPage");
// Mock the container component
vitest_1.vi.mock('../../containers/DomainAnalysisContainer', () => ({
    DomainAnalysisContainer: ({ initialData }) => (<div data-testid="mock-container">
      Domain Count: {initialData.domains.length}
    </div>)
}));
describe('DomainAnalysisPage', () => {
    const createFile = (content) => {
        return new File([JSON.stringify(content)], 'analysis-data.json', { type: 'application/json' });
    };
    const validData = {
        domains: [
            {
                id: 'domain1',
                name: 'Test Domain',
                type: 'entity',
                attributes: { complexity: 0.5 }
            }
        ],
        processes: [],
        processEdges: [],
        beliefs: [],
        beliefEdges: []
    };
    it('renders upload section initially', () => {
        (0, react_2.render)(<DomainAnalysisPage_1.DomainAnalysisPage />);
        expect(react_2.screen.getByText('Domain Analysis Dashboard')).toBeInTheDocument();
        expect(react_2.screen.getByText(/Upload your domain data/)).toBeInTheDocument();
    });
    it('handles valid file upload', async () => {
        (0, react_2.render)(<DomainAnalysisPage_1.DomainAnalysisPage />);
        const file = createFile(validData);
        const input = react_2.screen.getByLabelText(/upload/i);
        react_2.fireEvent.change(input, { target: { files: [file] } });
        await (0, react_2.waitFor)(() => {
            expect(react_2.screen.getByTestId('mock-container')).toBeInTheDocument();
            expect(react_2.screen.getByText('Domain Count: 1')).toBeInTheDocument();
        });
    });
    it('shows error for invalid file format', async () => {
        (0, react_2.render)(<DomainAnalysisPage_1.DomainAnalysisPage />);
        const invalidData = { notDomains: [] };
        const file = createFile(invalidData);
        const input = react_2.screen.getByLabelText(/upload/i);
        react_2.fireEvent.change(input, { target: { files: [file] } });
        await (0, react_2.waitFor)(() => {
            expect(react_2.screen.getByText(/Invalid data format/)).toBeInTheDocument();
        });
    });
    it('shows error for invalid domain data', async () => {
        (0, react_2.render)(<DomainAnalysisPage_1.DomainAnalysisPage />);
        const invalidData = {
            domains: [{ invalid: 'data' }]
        };
        const file = createFile(invalidData);
        const input = react_2.screen.getByLabelText(/upload/i);
        react_2.fireEvent.change(input, { target: { files: [file] } });
        await (0, react_2.waitFor)(() => {
            expect(react_2.screen.getByText(/Invalid domain data/)).toBeInTheDocument();
        });
    });
    it('handles file read error', async () => {
        (0, react_2.render)(<DomainAnalysisPage_1.DomainAnalysisPage />);
        const file = new File(['invalid json'], 'test.json', { type: 'application/json' });
        const input = react_2.screen.getByLabelText(/upload/i);
        react_2.fireEvent.change(input, { target: { files: [file] } });
        await (0, react_2.waitFor)(() => {
            expect(react_2.screen.getByText(/Failed to parse file/)).toBeInTheDocument();
        });
    });
    it('clears error when valid file is uploaded', async () => {
        (0, react_2.render)(<DomainAnalysisPage_1.DomainAnalysisPage />);
        // First upload invalid file
        const invalidFile = createFile({ notDomains: [] });
        const input = react_2.screen.getByLabelText(/upload/i);
        react_2.fireEvent.change(input, { target: { files: [invalidFile] } });
        await (0, react_2.waitFor)(() => {
            expect(react_2.screen.getByText(/Invalid data format/)).toBeInTheDocument();
        });
        // Then upload valid file
        const validFile = createFile(validData);
        react_2.fireEvent.change(input, { target: { files: [validFile] } });
        await (0, react_2.waitFor)(() => {
            expect(react_2.screen.queryByText(/Invalid data format/)).not.toBeInTheDocument();
            expect(react_2.screen.getByTestId('mock-container')).toBeInTheDocument();
        });
    });
});
