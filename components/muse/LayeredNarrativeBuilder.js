"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importStar(require("react"));
const narrativeAnalysis_1 = require("../../utils/narrativeAnalysis");
const feedbackAnalysis_1 = require("../../utils/feedbackAnalysis");
const contentSuggestion_1 = require("../../utils/contentSuggestion");
const dialogflowInteraction_1 = require("../../utils/dialogflowInteraction");
const analyticsTracking_1 = require("../../utils/analyticsTracking");
const export_1 = require("../../utils/export");
const usePerformanceMonitoring_1 = require("../../hooks/usePerformanceMonitoring");
const api_1 = require("../../utils/api");
/**
 * Component that displays analysis results.
 * @component
 * @param {Object} props - Component props
 * @param {AnalysisResult | null} props.results - The analysis results to display
 */
const AnalysisResults = react_1.default.memo(({ results }) => {
    if (!results)
        return null;
    return (<div>
            <h3>Analysis Results</h3>
            <p>Characters: {results.characters.join(', ')}</p>
            <p>Themes: {results.themes.join(', ')}</p>
            <p>Plot Points: {results.plot_points.join(', ')}</p>
        </div>);
});
const FeedbackDisplay = react_1.default.memo(({ feedback }) => {
    if (!feedback)
        return null;
    return (<div>
            <h3>Feedback</h3>
            <p>Sentiment Score: {feedback.sentimentScore}</p>
            <p>Sentiment Magnitude: {feedback.sentimentMagnitude}</p>
            <h4>Entities:</h4>
            <ul>
                {feedback.entities.map((entity, index) => (<li key={index}>{entity.name} ({entity.type})</li>))}
            </ul>
        </div>);
});
const SuggestionsList = react_1.default.memo(({ suggestions }) => {
    if (!suggestions.length)
        return null;
    return (<div>
            <h3>Content Suggestions</h3>
            <ul>
                {suggestions.map((suggestion, index) => (<li key={index}>{suggestion}</li>))}
            </ul>
        </div>);
});
const ChatInterface = react_1.default.memo(({ chatInput, chatResponses, onInputChange, onSubmit }) => {
    return (<>
            <h3>Chat with AI</h3>
            <input type="text" value={chatInput} onChange={(e) => onInputChange(e.target.value)} placeholder="Ask something..."/>
            <button onClick={onSubmit}>Send</button>
            <div>
                {chatResponses.map((response, index) => (<p key={index}>{response}</p>))}
            </div>
        </>);
});
/**
 * Main component for building layered narratives. Provides tools for narrative analysis,
 * feedback generation, and content suggestions.
 *
 * @component
 * @example
 * ```tsx
 * <LayeredNarrativeBuilder />
 * ```
 */
const LayeredNarrativeBuilder = () => {
    (0, usePerformanceMonitoring_1.usePerformanceMonitoring)('LayeredNarrativeBuilder');
    const [state, setState] = (0, react_1.useState)({
        narrativeText: '',
        analysisResults: null,
        feedback: null,
        suggestions: [],
        chatInput: '',
        chatResponses: []
    });
    /**
     * Handles the narrative analysis process.
     * Analyzes the narrative text and generates feedback.
     */
    const handleAnalyzeNarrative = (0, react_1.useCallback)(async () => {
        const results = (0, narrativeAnalysis_1.analyze_narrative)(state.narrativeText);
        setState(prev => ({ ...prev, analysisResults: results }));
        const feedbackResults = await (0, api_1.measureAPICall)('analyzeFeedback', () => (0, feedbackAnalysis_1.analyzeFeedback)(state.narrativeText));
        setState(prev => ({ ...prev, feedback: feedbackResults }));
        await (0, api_1.measureAPICall)('googleAnalytics', () => (0, analyticsTracking_1.sendEventToGoogleAnalytics)('user-client-id', 'Narrative', 'Analyze', 'User analyzed narrative'));
    }, [state.narrativeText]);
    const handleGetSuggestions = (0, react_1.useCallback)(async () => {
        const keywords = state.narrativeText.split(' ').slice(0, 3).join(', ');
        const contentSuggestions = await (0, contentSuggestion_1.getContentSuggestions)(keywords);
        setState(prev => ({ ...prev, suggestions: contentSuggestions || [] }));
    }, [state.narrativeText]);
    const handleChatSubmit = (0, react_1.useCallback)(async () => {
        const response = await (0, dialogflowInteraction_1.detectIntentTexts)(state.chatInput);
        setState(prev => ({
            ...prev,
            chatResponses: [...prev.chatResponses, `You: ${state.chatInput}`, `Bot: ${response}`],
            chatInput: ''
        }));
    }, [state.chatInput]);
    const handleExportPDF = (0, react_1.useCallback)(() => {
        (0, export_1.exportToPDF)(state.narrativeText);
    }, [state.narrativeText]);
    const handleExportWord = (0, react_1.useCallback)(() => {
        (0, export_1.exportToWord)(state.narrativeText);
    }, [state.narrativeText]);
    const handleExportPlainText = (0, react_1.useCallback)(() => {
        (0, export_1.exportToPlainText)(state.narrativeText);
    }, [state.narrativeText]);
    const handleTextChange = (0, react_1.useCallback)((value) => {
        setState(prev => ({ ...prev, narrativeText: value }));
    }, []);
    const handleChatInputChange = (0, react_1.useCallback)((value) => {
        setState(prev => ({ ...prev, chatInput: value }));
    }, []);
    // Memoize export buttons
    const exportButtons = (0, react_1.useMemo)(() => (<>
            <h3>Export Options</h3>
            <button onClick={handleExportPDF}>Export as PDF</button>
            <button onClick={handleExportWord}>Export as Word</button>
            <button onClick={handleExportPlainText}>Export as Plain Text</button>
        </>), [handleExportPDF, handleExportWord, handleExportPlainText]);
    return (<div>
            <h2>Layered Narrative Builder</h2>
            <textarea value={state.narrativeText} onChange={(e) => handleTextChange(e.target.value)} placeholder="Enter your narrative text here"/>
            <button onClick={handleAnalyzeNarrative}>Analyze Narrative</button>
            <button onClick={handleGetSuggestions}>Get Content Suggestions</button>
            
            <AnalysisResults results={state.analysisResults}/>
            <FeedbackDisplay feedback={state.feedback}/>
            <SuggestionsList suggestions={state.suggestions}/>
            
            <ChatInterface chatInput={state.chatInput} chatResponses={state.chatResponses} onInputChange={handleChatInputChange} onSubmit={handleChatSubmit}/>
            
            {exportButtons}
        </div>);
};
exports.default = react_1.default.memo(LayeredNarrativeBuilder);
