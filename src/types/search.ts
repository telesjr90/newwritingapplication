export interface SearchConfig {
    limit?: number;
    offset?: number;
    filters?: Record<string, any>;
}

export interface SearchResult<T> {
    items: T[];
    total: number;
    took: number;
}

export interface SearchSuggestion {
    text: string;
    score: number;
    type?: string;
} 