"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CognitiveAnalysisErrorBoundary = void 0;
const react_1 = __importDefault(require("react"));
const ErrorDisplay_1 = require("./ErrorDisplay");
const FeedbackForm_1 = require("./FeedbackForm");
const monitoring_1 = require("../../services/monitoring");
const errors_1 = require("../../types/errors");
class CognitiveAnalysisErrorBoundary extends react_1.Component {
    constructor(props) {
        super(props);
        this.handleRetry = () => {
            this.setState(prevState => ({
                error: null,
                errorInfo: null,
                retryCount: prevState.retryCount + 1
            }));
            this.props.onReset?.();
        };
        this.handleFeedbackSubmit = (feedback) => {
            monitoring_1.monitoring.logEvent('cognitive_analysis_feedback', {
                feedback,
                error: this.state.error?.message,
                retryCount: this.state.retryCount
            });
        };
        this.state = {
            error: null,
            errorInfo: null,
            retryCount: 0
        };
    }
    static getDerivedStateFromError(error) {
        return { error };
    }
    componentDidCatch(error, errorInfo) {
        this.setState({ errorInfo });
        monitoring_1.monitoring.logError('cognitive_analysis_error', {
            error: error.message,
            componentStack: errorInfo.componentStack,
            retryCount: this.state.retryCount
        });
    }
    render() {
        if (this.state.error) {
            const isAnalysisError = this.state.error instanceof errors_1.AnalysisError;
            const maxRetries = isAnalysisError ? 3 : 1;
            return (<div className="space-y-4">
          <ErrorDisplay_1.ErrorDisplay error={this.state.error} onRetry={this.state.retryCount < maxRetries ? this.handleRetry : undefined} retryCount={this.state.retryCount} maxRetries={maxRetries}/>
          {this.state.retryCount >= maxRetries && (<FeedbackForm_1.FeedbackForm onSubmit={this.handleFeedbackSubmit}/>)}
        </div>);
        }
        return this.props.children;
    }
}
exports.CognitiveAnalysisErrorBoundary = CognitiveAnalysisErrorBoundary;
