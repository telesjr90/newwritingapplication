"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const react_hooks_1 = require("@testing-library/react-hooks");
const useAnalysisState_1 = require("../useAnalysisState");
describe('useAnalysisState', () => {
    const wrapper = ({ children }) => ({ children }
        < /AnalysisProvider>
        < /MonitoringProvider>);
    it('should initialize with default state', () => {
        const { result } = (0, react_hooks_1.renderHook)(() => (0, useAnalysisState_1.useAnalysisState)(), { wrapper });
        expect(result.current.analysis).toBeNull();
        expect(result.current.state).toBe('idle');
        expect(result.current.isProcessing).toBe(false);
    });
    it('should process text and update state', async () => {
        const { result } = (0, react_hooks_1.renderHook)(() => (0, useAnalysisState_1.useAnalysisState)(), { wrapper });
        await (0, react_hooks_1.act)(async () => {
            await result.current.processText('Sample text for analysis');
        });
        expect(result.current.state).toBe('complete');
        expect(result.current.isProcessing).toBe(false);
    });
    it('should handle errors during processing', async () => {
        const { result } = (0, react_hooks_1.renderHook)(() => (0, useAnalysisState_1.useAnalysisState)(), { wrapper });
        await (0, react_hooks_1.act)(async () => {
            try {
                await result.current.processText('');
            }
            catch (error) {
                expect(error).toBeDefined();
            }
        });
        expect(result.current.isProcessing).toBe(false);
    });
});
