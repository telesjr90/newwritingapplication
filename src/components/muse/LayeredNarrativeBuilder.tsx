import React, { useState, useCallback, useMemo } from 'react';
import { analyze_narrative } from '@/components/muse/utils/narrativeAnalysis';
import { analyzeCustomFramework } from '@/components/muse/utils/customNarrativeAnalysis';
import { analyzeFeedback } from '@/components/muse/utils/feedbackAnalysis';
import { getContentSuggestions } from '@/components/muse/utils/contentSuggestion';
import { detectIntentTexts } from '@/components/muse/utils/dialogflowInteraction';
import { sendEventToGoogleAnalytics } from '@/components/muse/utils/analyticsTracking';
import { exportToPDF, exportToWord, exportToPlainText } from '@/components/muse/utils/export';
import { Plotline, Theme, CharacterArc, AnalysisResult } from '@/components/muse/types/narrative';
import { usePerformanceMonitoring } from '@/components/muse/hooks/usePerformanceMonitoring';
import { measureAPICall } from '@/components/muse/utils/api';

/**
 * Interface defining the state structure for the LayeredNarrativeBuilder component.
 * @interface LayeredNarrativeState
 */
interface LayeredNarrativeState {
    /** The current narrative text input by the user */
    narrativeText: string;
    /** Results from analyzing the narrative */
    analysisResults: AnalysisResult | null;
    /** Feedback generated from the narrative analysis */
    feedback: {
        sentimentScore: number;
        sentimentMagnitude: number;
        entities: Array<{
            name: string;
            type: string;
        }>;
    } | null;
    /** Content suggestions based on the narrative */
    suggestions: string[];
    /** Current chat input text */
    chatInput: string;
    /** History of chat responses */
    chatResponses: string[];
}

/**
 * Component that displays analysis results.
 * @component
 * @param {Object} props - Component props
 * @param {AnalysisResult | null} props.results - The analysis results to display
 */
const AnalysisResults = React.memo(({ results }: { results: AnalysisResult | null }) => {
    if (!results) {return null;}
    return (
        <div>
            <h3>Analysis Results</h3>
            <p>Characters: {results.characters.join(', ')}</p>
            <p>Themes: {results.themes.join(', ')}</p>
            <p>Plot Points: {results.plot_points.join(', ')}</p>
        </div>
    );
});

const FeedbackDisplay = React.memo(({ feedback }: { feedback: LayeredNarrativeState['feedback'] }) => {
    if (!feedback) {return null;}
    return (
        <div>
            <h3>Feedback</h3>
            <p>Sentiment Score: {feedback.sentimentScore}</p>
            <p>Sentiment Magnitude: {feedback.sentimentMagnitude}</p>
            <h4>Entities:</h4>
            <ul>
                {feedback.entities.map((entity, index) => (
                    <li key={index}>{entity.name} ({entity.type})</li>
                ))}
            </ul>
        </div>
    );
});

const SuggestionsList = React.memo(({ suggestions }: { suggestions: string[] }) => {
    if (!suggestions.length) {return null;}
    return (
        <div>
            <h3>Content Suggestions</h3>
            <ul>
                {suggestions.map((suggestion, index) => (
                    <li key={index}>{suggestion}</li>
                ))}
            </ul>
        </div>
    );
});

const ChatInterface = React.memo(({ 
    chatInput, 
    chatResponses,
    onInputChange,
    onSubmit
}: { 
    chatInput: string;
    chatResponses: string[];
    onInputChange: (value: string) => void;
    onSubmit: () => void;
}) => {
    return (
        <>
            <h3>Chat with AI</h3>
            <input
                type="text"
                value={chatInput}
                onChange={(e) => onInputChange(e.target.value)}
                placeholder="Ask something..."
            />
            <button onClick={onSubmit}>Send</button>
            <div>
                {chatResponses.map((response, index) => (
                    <p key={index}>{response}</p>
                ))}
            </div>
        </>
    );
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
const LayeredNarrativeBuilder: React.FC = () => {
    usePerformanceMonitoring('LayeredNarrativeBuilder');
    
    const [state, setState] = useState<LayeredNarrativeState>({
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
    const handleAnalyzeNarrative = useCallback(async () => {
        const results = analyze_narrative(state.narrativeText);
        setState(prev => ({ ...prev, analysisResults: results }));

        const feedbackResults = await measureAPICall(
            'analyzeFeedback',
            () => analyzeFeedback(state.narrativeText)
        );
        setState(prev => ({ ...prev, feedback: feedbackResults }));

        await measureAPICall(
            'googleAnalytics',
            () => sendEventToGoogleAnalytics('user-client-id', 'Narrative', 'Analyze', 'User analyzed narrative')
        );
    }, [state.narrativeText]);

    const handleGetSuggestions = useCallback(async () => {
        const keywords = state.narrativeText.split(' ').slice(0, 3).join(', ');
        const contentSuggestions = await getContentSuggestions(keywords);
        setState(prev => ({ ...prev, suggestions: contentSuggestions || [] }));
    }, [state.narrativeText]);

    const handleChatSubmit = useCallback(async () => {
        const response = await detectIntentTexts(state.chatInput);
        setState(prev => ({
            ...prev,
            chatResponses: [...prev.chatResponses, `You: ${state.chatInput}`, `Bot: ${response}`],
            chatInput: ''
        }));
    }, [state.chatInput]);

    const handleExportPDF = useCallback(() => {
        exportToPDF(state.narrativeText);
    }, [state.narrativeText]);

    const handleExportWord = useCallback(() => {
        exportToWord(state.narrativeText);
    }, [state.narrativeText]);

    const handleExportPlainText = useCallback(() => {
        exportToPlainText(state.narrativeText);
    }, [state.narrativeText]);

    const handleTextChange = useCallback((value: string) => {
        setState(prev => ({ ...prev, narrativeText: value }));
    }, []);

    const handleChatInputChange = useCallback((value: string) => {
        setState(prev => ({ ...prev, chatInput: value }));
    }, []);

    // Memoize export buttons
    const exportButtons = useMemo(() => (
        <>
            <h3>Export Options</h3>
            <button onClick={handleExportPDF}>Export as PDF</button>
            <button onClick={handleExportWord}>Export as Word</button>
            <button onClick={handleExportPlainText}>Export as Plain Text</button>
        </>
    ), [handleExportPDF, handleExportWord, handleExportPlainText]);

    return (
        <div>
            <h2>Layered Narrative Builder</h2>
            <textarea
                value={state.narrativeText}
                onChange={(e) => handleTextChange(e.target.value)}
                placeholder="Enter your narrative text here"
            />
            <button onClick={handleAnalyzeNarrative}>Analyze Narrative</button>
            <button onClick={handleGetSuggestions}>Get Content Suggestions</button>
            
            <AnalysisResults results={state.analysisResults} />
            <FeedbackDisplay feedback={state.feedback} />
            <SuggestionsList suggestions={state.suggestions} />
            
            <ChatInterface
                chatInput={state.chatInput}
                chatResponses={state.chatResponses}
                onInputChange={handleChatInputChange}
                onSubmit={handleChatSubmit}
            />
            
            {exportButtons}
        </div>
    );
};

export default React.memo(LayeredNarrativeBuilder); 
