"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const react_2 = require("@testing-library/react");
const vitest_1 = require("vitest");
const FileUpload_1 = require("../../../components/common/FileUpload");
describe('FileUpload', () => {
    const mockOnFileUpload = vitest_1.vi.fn();
    beforeEach(() => {
        mockOnFileUpload.mockClear();
    });
    it('renders upload area', () => {
        (0, react_2.render)(<FileUpload_1.FileUpload onFileUpload={mockOnFileUpload}/>);
        expect(react_2.screen.getByText(/Drop files to upload/)).toBeInTheDocument();
        expect(react_2.screen.getByText(/browse/)).toBeInTheDocument();
    });
    it('handles file selection through input', () => {
        (0, react_2.render)(<FileUpload_1.FileUpload onFileUpload={mockOnFileUpload}/>);
        const file = new File(['test'], 'test.txt', { type: 'text/plain' });
        const input = react_2.screen.getByLabelText(/upload/i);
        react_2.fireEvent.change(input, { target: { files: [file] } });
        expect(mockOnFileUpload).toHaveBeenCalledWith(file);
    });
    it('handles file drop', () => {
        (0, react_2.render)(<FileUpload_1.FileUpload onFileUpload={mockOnFileUpload}/>);
        const file = new File(['test'], 'test.txt', { type: 'text/plain' });
        const dropArea = react_2.screen.getByText(/Drop files to upload/);
        react_2.fireEvent.drop(dropArea, {
            dataTransfer: {
                files: [file]
            }
        });
        expect(mockOnFileUpload).toHaveBeenCalledWith(file);
    });
    it('prevents default drag over behavior', () => {
        (0, react_2.render)(<FileUpload_1.FileUpload onFileUpload={mockOnFileUpload}/>);
        const dropArea = react_2.screen.getByText(/Drop files to upload/);
        const dragOverEvent = createEvent.dragOver(dropArea);
        const preventDefaultSpy = vitest_1.vi.spyOn(dragOverEvent, 'preventDefault');
        (0, react_2.fireEvent)(dropArea, dragOverEvent);
        expect(preventDefaultSpy).toHaveBeenCalled();
    });
    it('accepts custom file types', () => {
        (0, react_2.render)(<FileUpload_1.FileUpload onFileUpload={mockOnFileUpload} accept=".json"/>);
        const input = react_2.screen.getByLabelText(/upload/i);
        expect(input).toHaveAttribute('accept', '.json');
    });
    it('applies custom className', () => {
        const { container } = (0, react_2.render)(<FileUpload_1.FileUpload onFileUpload={mockOnFileUpload} className="custom-class"/>);
        expect(container.firstChild).toHaveClass('custom-class');
    });
});
