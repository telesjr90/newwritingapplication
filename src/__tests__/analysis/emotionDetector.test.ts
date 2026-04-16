import { EmotionDetector } from '../../analysis/emotionDetector';

describe('EmotionDetector', () => {
    let detector: EmotionDetector;

    beforeEach(() => {
        detector = new EmotionDetector();
    });

    it('should detect basic emotions from text', () => {
        const text = 'She was happy and laughed with joy. He felt sad and cried.';
        const analysis = detector.analyze(text);

        expect(analysis.dominantEmotions.length).toBeGreaterThan(0);
        expect(analysis.dominantEmotions[0].emotion).toBe('joy');
        expect(analysis.dominantEmotions[1].emotion).toBe('sadness');
    });

    it('should calculate emotional intensity correctly', () => {
        const text = 'He was absolutely furious, enraged with anger, and screamed in rage.';
        const analysis = detector.analyze(text);

        expect(analysis.dominantEmotions[0].emotion).toBe('anger');
        expect(analysis.dominantEmotions[0].intensity).toBeGreaterThanOrEqual(0.9);
    });

    it('should provide context for detected emotions', () => {
        const text = 'The beginning. She was terrified of the dark. The end.';
        const analysis = detector.analyze(text);

        const fearEmotion = analysis.dominantEmotions.find(e => e.emotion === 'fear');
        expect(fearEmotion).toBeDefined();
        expect(fearEmotion?.context).toContain('terrified');
    });

    it('should handle text without emotions', () => {
        const text = 'The sun rises in the east and sets in the west.';
        const analysis = detector.analyze(text);

        expect(analysis.dominantEmotions).toHaveLength(0);
        expect(analysis.emotionalRange.min).toBe(0);
        expect(analysis.emotionalRange.max).toBe(0);
    });

    it('should respect context size parameter', () => {
        const detector = new EmotionDetector({ contextSize: 20 });
        const text = 'A very long sentence before. She was extremely happy today. A very long sentence after.';
        const analysis = detector.analyze(text);

        const joyEmotion = analysis.dominantEmotions.find(e => e.emotion === 'joy');
        expect(joyEmotion?.context.length).toBeLessThanOrEqual(20);
    });

    it('should allow adding custom emotion patterns', () => {
        detector.addPattern({
            emotion: 'excitement',
            patterns: [/thrilled|excited|pumped/i],
            intensity: 0.8
        });

        const text = 'She was thrilled about the news!';
        const analysis = detector.analyze(text);

        const excitementEmotion = analysis.dominantEmotions.find(e => e.emotion === 'excitement');
        expect(excitementEmotion).toBeDefined();
    });

    it('should handle multiple emotions in the same sentence', () => {
        const text = 'She was happy but also scared of what might happen.';
        const analysis = detector.analyze(text);

        const emotions = analysis.dominantEmotions.map(e => e.emotion);
        expect(emotions).toContain('joy');
        expect(emotions).toContain('fear');
    });

    it('should calculate emotional range correctly', () => {
        const text = 'He was slightly annoyed. She was absolutely furious. They were mildly amused.';
        const analysis = detector.analyze(text);

        expect(analysis.emotionalRange.min).toBeLessThan(analysis.emotionalRange.max);
        expect(analysis.emotionalRange.average).toBeGreaterThan(0);
    });

    it('should handle empty text gracefully', () => {
        const analysis = detector.analyze('');

        expect(analysis.dominantEmotions).toHaveLength(0);
        expect(analysis.patterns).toHaveLength(0);
        expect(analysis.emotionalRange.average).toBe(0);
    });

    it('should track emotional arcs over text', () => {
        const text = `
            She was happy at first.
            Then she became angry when she discovered the truth.
            Finally, she was overcome with sadness.
        `;

        const arcs = detector.trackEmotionalArc(text, 50);

        expect(arcs.length).toBeGreaterThan(0);
        expect(arcs[0].emotion).toBe('joy');
        expect(arcs[1].emotion).toBe('anger');
        expect(arcs[2].emotion).toBe('sadness');
    });

    it('should accumulate emotion intensity for repeated emotions', () => {
        const text = 'He was angry, furious, and enraged, his temper flaring uncontrollably.';
        const analysis = detector.analyze(text);

        const angerEmotion = analysis.dominantEmotions.find(e => e.emotion === 'anger');
        expect(angerEmotion?.intensity).toBeGreaterThanOrEqual(0.9);
        
        const angerPattern = analysis.patterns.find(p => p.emotion === 'anger');
        expect(angerPattern?.frequency).toBeGreaterThan(1);
    });

    it('should filter emotions below minimum intensity', () => {
        const detector = new EmotionDetector({ minIntensity: 0.8 });
        const text = 'He was slightly annoyed but absolutely furious.';
        const analysis = detector.analyze(text);

        expect(analysis.dominantEmotions.every(e => e.intensity >= 0.8)).toBe(true);
    });
}); 