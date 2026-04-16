export interface CustomNarrativeFramework {
    id: string;
    name: string;
    elements: Array<{
        id: string;
        name: string;
        description: string;
        weight: number;
    }>;
} 