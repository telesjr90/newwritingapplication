"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AnalysisErrorBoundary = void 0;
const react_1 = __importDefault(require("react"));
const ErrorDisplay_1 = require("./ErrorDisplay");
const errorService_1 = require("../../services/errorService");
const FeedbackForm_1 = require("./FeedbackForm");
class AnalysisErrorBoundary extends react_1.Component {
    constructor(props) {
        super(props);
        this.handleRetry = () => {
            if (this.state.retryCount >= (this.props.maxRetries || 3)) {
                this.setState({ showFeedback: true });
                return;
            }
            this.setState(prev => ({
                hasError: false,
                error: null,
                retryCount: prev.retryCount + 1
            }));
        };
        this.handleFeedbackSubmit = async (feedback) => {
            if (this.state.error instanceof errorService_1.AnalysisError) {
                await errorService_1.errorService.reportUserFeedback(this.state.error, feedback);
            }
            this.setState({ showFeedback: false });
        };
        this.state = {
            hasError: false,
            error: null,
            retryCount: 0,
            showFeedback: false
        };
    }
    static getDerivedStateFromError(error) {
        return {
            hasError: true,
            error
        };
    }
    componentDidCatch(error, errorInfo) {
        const analysisError = new errorService_1.AnalysisError(error.message, {
            severity: errorService_1.errorService.categorizeError(error),
            component: this.constructor.name,
            context: {
                errorInfo,
                componentStack: errorInfo.componentStack
            }
        });
        errorService_1.errorService.logError(analysisError);
        this.props.onError?.(analysisError, errorInfo);
    }
    render() {
        if (this.state.hasError) {
            if (this.props.fallback) {
                return this.props.fallback;
            }
            return (<div className="p-4 bg-red-50 rounded-lg">
          <ErrorDisplay_1.ErrorDisplay error={this.state.error || new Error('Unknown error occurred')} onRetry={this.handleRetry} retryCount={this.state.retryCount} maxRetries={this.props.maxRetries}/>
          {this.state.showFeedback && (<FeedbackForm_1.FeedbackForm onSubmit={this.handleFeedbackSubmit}/>)}
        </div>);
        }
        return this.props.children;
    }
}
exports.AnalysisErrorBoundary = AnalysisErrorBoundary;
AnalysisErrorBoundary.defaultProps = {
    maxRetries: 3
};
