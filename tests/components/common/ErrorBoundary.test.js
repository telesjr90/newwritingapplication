"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const react_2 = require("@testing-library/react");
const vitest_1 = require("vitest");
const ErrorBoundary_1 = require("../../../components/common/ErrorBoundary");
const errorTracking_1 = require("../../../services/errorTracking");
// Mock error tracking service
vitest_1.vi.mock('../../../services/errorTracking', () => ({
    errorTracking: {
        trackError: vitest_1.vi.fn()
    }
}));
// Component that throws an error
const ThrowError = ({ message }) => {
    throw new Error(message);
};
describe('ErrorBoundary', () => {
    beforeEach(() => {
        vitest_1.vi.spyOn(console, 'error').mockImplementation(() => { });
    });
    afterEach(() => {
        vitest_1.vi.clearAllMocks();
    });
    it('renders children when no error occurs', () => {
        (0, react_2.render)(<ErrorBoundary_1.ErrorBoundary>
        <div>Test Content</div>
      </ErrorBoundary_1.ErrorBoundary>);
        expect(react_2.screen.getByText('Test Content')).toBeInTheDocument();
    });
    it('renders default error UI when error occurs', () => {
        const errorMessage = 'Test Error';
        (0, react_2.render)(<ErrorBoundary_1.ErrorBoundary>
        <ThrowError message={errorMessage}/>
      </ErrorBoundary_1.ErrorBoundary>);
        expect(react_2.screen.getByText('Something went wrong')).toBeInTheDocument();
        if (process.env.NODE_ENV === 'development') {
            expect(react_2.screen.getByText(errorMessage)).toBeInTheDocument();
        }
    });
    it('renders custom fallback when provided', () => {
        const fallback = <div>Custom Error UI</div>;
        (0, react_2.render)(<ErrorBoundary_1.ErrorBoundary fallback={fallback}>
        <ThrowError message="Test Error"/>
      </ErrorBoundary_1.ErrorBoundary>);
        expect(react_2.screen.getByText('Custom Error UI')).toBeInTheDocument();
    });
    it('calls onError prop when error occurs', () => {
        const onError = vitest_1.vi.fn();
        const errorMessage = 'Test Error';
        (0, react_2.render)(<ErrorBoundary_1.ErrorBoundary onError={onError}>
        <ThrowError message={errorMessage}/>
      </ErrorBoundary_1.ErrorBoundary>);
        expect(onError).toHaveBeenCalledWith(expect.any(Error), expect.objectContaining({
            componentStack: expect.any(String)
        }));
    });
    it('tracks error with error tracking service', () => {
        const errorMessage = 'Test Error';
        (0, react_2.render)(<ErrorBoundary_1.ErrorBoundary>
        <ThrowError message={errorMessage}/>
      </ErrorBoundary_1.ErrorBoundary>);
        expect(errorTracking_1.errorTracking.trackError).toHaveBeenCalledWith(expect.any(Error), expect.objectContaining({
            component: 'ErrorBoundary',
            metadata: expect.objectContaining({
                componentStack: expect.any(String)
            })
        }));
    });
});
