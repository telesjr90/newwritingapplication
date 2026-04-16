import { render, screen } from '../utils/test-utils';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
;
import type { NarrativeAnalysis, ThemeData } from '../../types/narrative';
import { NarrativeProvider } from '../../contexts/NarrativeContext';
import { ThemeAnalysis } from '../../components/narrative/ThemeAnalysis';
import { StoryDynamics } from '../../components/narrative/StoryDynamics';
import { 
    measureTestPerformance, 
    setupTestEnvironment
} from '../helpers/testUtils';

interface NarrativeTestCase {
    input: {
        themes: ThemeData[];
        content: string;
    };
    expectedAnalysis: Partial<NarrativeAnalysis>;
    shouldThrowError?: boolean;
}

describe('Narrative Integration', () => {
    setupTestEnvironment();

    beforeEach(() => {
        vi.clearAllMocks();
        localStorage.clear();
    });

    afterEach(() => {
        localStorage.clear();
    });

    // Test implementation...
});

// Rest of the file... 