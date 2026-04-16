import { StoryStructure, StoryPoint, DramaticaDomain } from '../../types/dramatica';
import { logger } from '../../logging/logger';

export class StructureAnalyzer {
    async analyze(text: string): Promise<StoryStructure> {
        try {
            const acts = await this.identifyActs(text);
            const progression = await this.analyzeProgression(acts);
            const dynamics = await this.analyzeDynamics(text);

            return {
                acts,
                progression,
                dynamics,
                confidence: this.calculateConfidence(acts)
            };
        } catch (error) {
            logger.error('Structure analysis failed', { error });
            throw error;
        }
    }

    private async identifyActs(text: string): Promise<StoryPoint[]> {
        const acts: StoryPoint[] = [];
        
        // Act 1
        acts.push({
            id: 'act1',
            type: 'act',
            description: 'Setup and Initial Problem',
            dramaticValue: 1.0
        });

        // Add signposts within Act 1
        acts.push({
            id: 'signpost1',
            type: 'signpost',
            act: 1,
            domain: 'Universe',
            description: 'Initial Situation',
            dramaticValue: 0.8,
            dramaticaElements: ['situation', 'past']
        });

        // Similar pattern for other acts...

        return acts;
    }

    private async analyzeProgression(acts: StoryPoint[]): Promise<{
        throughlineProgress: number;
        signposts: StoryPoint[];
    }> {
        return {
            throughlineProgress: this.calculateProgress(acts),
            signposts: acts.filter(act => act.type === 'signpost')
        };
    }

    private async analyzeDynamics(text: string): Promise<{
        direction: 'start-stop' | 'stop-start';
        approach: 'doer' | 'be-er';
        style: 'linear' | 'holistic';
    }> {
        return {
            direction: this.determineDirection(text),
            approach: this.determineApproach(text),
            style: this.determineStyle(text)
        };
    }

    private calculateProgress(acts: StoryPoint[]): number {
        const totalPoints = acts.reduce((sum, act) => sum + act.dramaticValue, 0);
        return totalPoints / acts.length;
    }

    private determineDirection(text: string): 'start-stop' | 'stop-start' {
        return text.match(/begin|initiate|start/i) ? 'start-stop' : 'stop-start';
    }

    private determineApproach(text: string): 'doer' | 'be-er' {
        return text.match(/action|do|make|create/i) ? 'doer' : 'be-er';
    }

    private determineStyle(text: string): 'linear' | 'holistic' {
        return text.match(/step|sequence|order|progression/i) ? 'linear' : 'holistic';
    }

    private calculateConfidence(acts: StoryPoint[]): number {
        return acts.reduce((sum, act) => sum + act.dramaticValue, 0) / acts.length;
    }
} 