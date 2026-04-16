import { dramaticaSchema } from '../../schema/DramaticaSchema';
import DramaticaProcessor from '../DramaticaProcessor';

describe('DramaticaProcessor', () => {
  let processor: DramaticaProcessor;
  const sampleText = `
    At first, the protagonist faced a difficult choice. The hero's mind was troubled
    by psychological conflict. Later, as time passed, they gradually developed a
    better understanding of the situation. When the crisis hit, the villain revealed
    their true nature. The mentor provided guidance about faith and truth.
    Finally, in the end, transformation led to growth and resolution.
  `;

  beforeEach(() => {
    processor = new DramaticaProcessor();
  });

  describe('pattern initialization', () => {
    it('should initialize with default patterns', () => {
      expect(processor['patterns'].STORYMIND).toBeDefined();
      expect(processor['patterns'].CHARACTER).toBeDefined();
      expect(processor['patterns'].PLOTDYNAMIC).toBeDefined();
      expect(processor['patterns'].THEME).toBeDefined();
    });

    it('should include patterns from Dramatica schema', () => {
      const schemaElements = Array.from(dramaticaSchema['classes'].values())
        .flatMap(c => c.elements)
        .map(e => e.name.toLowerCase());

      const storymindTerms = processor['patterns'].STORYMIND.flatMap(p => p.terms).map(t =>
        t.toLowerCase()
      );

      schemaElements.forEach(element => {
        expect(storymindTerms).toContain(element);
      });
    });
  });

  describe('text processing', () => {
    it('should extract elements from text', () => {
      const result = processor.processText(sampleText);

      expect(result.elements.characters).toContainEqual(
        expect.objectContaining({
          text: 'protagonist',
          type: 'CHARACTER',
        })
      );

      expect(result.elements.storymind).toContainEqual(
        expect.objectContaining({
          text: 'psychological',
          type: 'STORYMIND',
        })
      );

      expect(result.elements.plotDynamics).toContainEqual(
        expect.objectContaining({
          text: 'transformation',
          type: 'PLOTDYNAMIC',
        })
      );

      expect(result.elements.themes).toContainEqual(
        expect.objectContaining({
          text: 'faith',
          type: 'THEME',
        })
      );
    });

    it('should analyze temporal flow', () => {
      const result = processor.processText(sampleText);

      expect(result.temporalFlow.stages).toContainEqual(
        expect.objectContaining({
          stage: 'setup',
          text: 'at first',
        })
      );

      expect(result.temporalFlow.stages).toContainEqual(
        expect.objectContaining({
          stage: 'development',
          text: 'gradually',
        })
      );

      expect(result.temporalFlow.stages).toContainEqual(
        expect.objectContaining({
          stage: 'crisis',
          text: 'crisis',
        })
      );

      expect(result.temporalFlow.stages).toContainEqual(
        expect.objectContaining({
          stage: 'resolution',
          text: 'in the end',
        })
      );
    });

    it('should calculate metrics', () => {
      const result = processor.processText(sampleText);

      expect(result.metrics.coherence).toBeGreaterThan(0);
      expect(result.metrics.coherence).toBeLessThanOrEqual(1);

      expect(result.metrics.tension).toBeGreaterThan(0);
      expect(result.metrics.tension).toBeLessThanOrEqual(1);

      expect(result.metrics.pacing).toBeGreaterThan(0);
      expect(result.metrics.pacing).toBeLessThanOrEqual(1);
    });
  });

  describe('element extraction', () => {
    it('should extract elements with correct positions', () => {
      const result = processor.processText(sampleText);
      const protagonist = result.elements.characters.find(e => e.text === 'protagonist');

      expect(protagonist).toBeDefined();
      expect(protagonist?.start).toBeGreaterThanOrEqual(0);
      expect(protagonist?.end).toBeLessThan(sampleText.length);
      expect(sampleText.slice(protagonist!.start, protagonist!.end)).toBe('protagonist');
    });

    it('should include context in extracted elements', () => {
      const result = processor.processText(sampleText);
      const elements = Object.values(result.elements).flat();

      elements.forEach(element => {
        expect(element.context).toBeDefined();
        expect(element.context.length).toBeGreaterThan(element.text.length);
        expect(element.context).toContain(element.text);
      });
    });

    it('should assign confidence scores', () => {
      const result = processor.processText(sampleText);
      const elements = Object.values(result.elements).flat();

      elements.forEach(element => {
        expect(element.confidence).toBeGreaterThan(0);
        expect(element.confidence).toBeLessThanOrEqual(1);
      });
    });
  });

  describe('temporal analysis', () => {
    it('should detect stage sequence', () => {
      const result = processor.processText(sampleText);
      const stages = result.temporalFlow.stages.map(s => s.stage);

      expect(stages).toEqual(
        expect.arrayContaining(['setup', 'development', 'crisis', 'resolution'])
      );

      // Check sequence order
      const setupIndex = stages.indexOf('setup');
      const developmentIndex = stages.indexOf('development');
      const crisisIndex = stages.indexOf('crisis');
      const resolutionIndex = stages.indexOf('resolution');

      expect(setupIndex).toBeLessThan(developmentIndex);
      expect(developmentIndex).toBeLessThan(crisisIndex);
      expect(crisisIndex).toBeLessThan(resolutionIndex);
    });

    it('should calculate element progression', () => {
      const result = processor.processText(sampleText);

      result.temporalFlow.progression.forEach(stage => {
        expect(stage.elements).toBeDefined();
        expect(Object.values(stage.elements).every(weight => weight >= 0 && weight <= 1)).toBe(
          true
        );
      });
    });

    it('should handle missing temporal markers', () => {
      const textWithoutMarkers = 'A simple text without any temporal markers.';
      const result = processor.processText(textWithoutMarkers);

      expect(result.temporalFlow.stages).toHaveLength(0);
      expect(result.temporalFlow.progression).toHaveLength(0);
    });
  });

  describe('metric calculations', () => {
    it('should calculate coherence based on element distribution', () => {
      const result = processor.processText(sampleText);
      expect(result.metrics.coherence).toBeGreaterThan(0.5); // Expect high coherence for well-structured text
    });

    it('should calculate tension based on conflict patterns', () => {
      const highTensionText = `
        The protagonist violently confronted the antagonist. A fierce battle ensued.
        The crisis deepened as conflict escalated. Finally, a dramatic resolution.
      `;
      const result = processor.processText(highTensionText);
      expect(result.metrics.tension).toBeGreaterThan(0.7); // Expect high tension
    });

    it('should calculate pacing based on marker distribution', () => {
      const wellPacedText = `
        At first, the story began slowly. Then, events started to unfold.
        Later, the pace quickened. Suddenly, crisis struck.
        Finally, everything resolved quickly.
      `;
      const result = processor.processText(wellPacedText);
      expect(result.metrics.pacing).toBeGreaterThan(0.7); // Expect good pacing
    });
  });
});
