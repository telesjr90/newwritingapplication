import { CharacterArcAnalyzer } from '../../analysis/characterArc';
import type { EmotionArc } from '../../types/analysis';

describe('CharacterArcAnalyzer', () => {
    let analyzer: CharacterArcAnalyzer;

    beforeEach(() => {
        analyzer = new CharacterArcAnalyzer();
    });

    it('should analyze basic character arc', () => {
        const text = `
            John was happy and laughing with his friends.
            Later, John became angry when he discovered the truth.
            Finally, John felt scared and alone in the dark.
        `;

        const arc = analyzer.analyzeCharacterArc(text, 'John');

        expect(arc.character).toBe('John');
        expect(arc.emotions).toHaveLength(3);
        expect(arc.emotionalVariability).toBeGreaterThan(0);
        
        // Verify emotion sequence
        const emotionSequence = arc.emotions.map(e => e.emotion);
        expect(emotionSequence).toContain('joy');
        expect(emotionSequence).toContain('anger');
        expect(emotionSequence).toContain('fear');
    });

    it('should handle character with no emotional content', () => {
        const text = 'John walked to the store. John bought some groceries.';
        const arc = analyzer.analyzeCharacterArc(text, 'John');

        expect(arc.emotions).toHaveLength(2);
        expect(arc.emotions[0].emotion).toBe('neutral');
        expect(arc.emotionalVariability).toBe(0);
    });

    it('should handle non-existent character', () => {
        const text = 'Mary was happy and excited.';
        const arc = analyzer.analyzeCharacterArc(text, 'John');

        expect(arc.emotions).toHaveLength(0);
        expect(arc.dominantEmotion).toBe('neutral');
        expect(arc.emotionalVariability).toBe(0);
    });

    it('should calculate emotional variability correctly', () => {
        const text = `
            John was happy.
            John was still happy.
            John remained happy throughout the day.
        `;

        const arc = analyzer.analyzeCharacterArc(text, 'John');
        expect(arc.emotionalVariability).toBe(0); // No emotional changes

        const text2 = `
            John was happy.
            John became angry.
            John was scared.
            John felt joy again.
        `;

        const arc2 = analyzer.analyzeCharacterArc(text2, 'John');
        expect(arc2.emotionalVariability).toBeGreaterThan(0.5); // Multiple emotional changes
    });

    it('should respect context size parameter', () => {
        const text = `
            It was a very long and uneventful day at work.
            John was suddenly surprised by an unexpected visitor.
            The rest of the day continued as usual.
        `;

        const arc = analyzer.analyzeCharacterArc(text, 'John', 20);
        
        // Context should be limited
        arc.emotions.forEach(emotion => {
            expect(emotion.context.length).toBeLessThanOrEqual(50); // ~20 chars before + name + 20 chars after
        });
    });

    it('should find dominant emotion correctly', () => {
        const text = `
            John was happy.
            John became angry.
            John was furious.
            John raged with anger.
            John felt a moment of joy.
        `;

        const arc = analyzer.analyzeCharacterArc(text, 'John');
        expect(arc.dominantEmotion).toBe('anger'); // Most frequent and intense emotion
    });

    it('should handle multiple mentions in same context', () => {
        const text = 'John was happy when John received the news, but John became worried later.';
        const arc = analyzer.analyzeCharacterArc(text, 'John');

        expect(arc.emotions).toHaveLength(3);
        expect(arc.emotions[0].emotion).toBe('joy');
        expect(arc.emotions[2].emotion).toBe('fear');
    });

    it('should get current emotion correctly', () => {
        const text = `
            John was happy initially.
            Later, John became very angry.
        `;

        const arc = analyzer.analyzeCharacterArc(text, 'John');
        const currentEmotion = analyzer.getCurrentEmotion(arc);

        expect(currentEmotion.emotion).toBe('anger');
        expect(currentEmotion.intensity).toBeGreaterThan(0);
        expect(currentEmotion.context).toContain('angry');
    });

    it('should handle empty text', () => {
        const arc = analyzer.analyzeCharacterArc('', 'John');

        expect(arc.emotions).toHaveLength(0);
        expect(arc.dominantEmotion).toBe('neutral');
        expect(arc.emotionalVariability).toBe(0);

        const currentEmotion = analyzer.getCurrentEmotion(arc);
        expect(currentEmotion.emotion).toBe('neutral');
        expect(currentEmotion.intensity).toBe(0);
        expect(currentEmotion.context).toBe('');
    });
}); 