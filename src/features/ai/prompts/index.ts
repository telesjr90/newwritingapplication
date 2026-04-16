export * from './characterAnalysis';
export * from './structureAnalysis';
export * from './textAnalysis';
export * from './themeAnalysis';
export * from './types';

// Common prompt utilities and helpers
export const createPrompt = (
  template: string,
  variables: Record<string, any>
): string => {
  return template.replace(/\{(\w+)\}/g, (_, key) => variables[key] || '');
};

// Shared system context for all LLMs
export const SHARED_CONTEXT = `You are a literary analysis AI assistant. Your role is to help analyze text for:
- Narrative structure and patterns
- Character development and arcs
- Thematic elements and symbolism
- Writing style and tone
- Plot coherence and pacing

Provide detailed, specific analysis while maintaining objectivity.
Focus on textual evidence to support your observations.`;
