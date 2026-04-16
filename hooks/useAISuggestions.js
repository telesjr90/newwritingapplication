"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useAISuggestions = void 0;
const react_1 = require("react");
const aiService_1 = require("../services/aiService");
const useAISuggestions = () => {
    const [suggestions, setSuggestions] = (0, react_1.useState)([]);
    const [loading, setLoading] = (0, react_1.useState)(false);
    const getSuggestions = (0, react_1.useCallback)(async (text, options) => {
        try {
            setLoading(true);
            const response = await (0, aiService_1.analyzeWithAI)(text, options);
            setSuggestions(response.suggestions);
            return response.suggestions;
        }
        catch (error) {
            console.error('Failed to get AI suggestions:', error);
            return [];
        }
        finally {
            setLoading(false);
        }
    }, []);
    const applySuggestion = (0, react_1.useCallback)((suggestion) => {
        // Implementation for applying a suggestion
        console.log('Applying suggestion:', suggestion);
    }, []);
    return {
        suggestions,
        loading,
        getSuggestions,
        applySuggestion
    };
};
exports.useAISuggestions = useAISuggestions;
