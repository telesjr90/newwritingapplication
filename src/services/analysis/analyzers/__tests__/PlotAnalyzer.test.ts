import type { ProcessedText } from '../../text/DramaticaProcessor';
import PlotAnalyzer from '../PlotAnalyzer';

describe('PlotAnalyzer', () => {
  let plotAnalyzer: PlotAnalyzer;
  let mockProcessedText: ProcessedText;

  beforeEach(() => {
    plotAnalyzer = new PlotAnalyzer();
    mockProcessedText = {
      elements: {
        plotDynamics: [
          {
            text: 'main quest',
            context: 'The primary storyline about saving the world',
          },
          {
            text: 'personal journey',
            context: 'Character development subplot',
          },
        ],
        characters: [
          { text: 'Hero', context: 'The main protagonist' },
          { text: 'Mentor', context: 'Guides the hero' },
        ],
        themes: [
          { text: 'sacrifice', context: 'Theme of personal sacrifice' },
          { text: 'growth', context: 'Theme of personal growth' },
        ],
      },
      temporalFlow: {
        stages: [
          {
            text: 'One day, the hero unexpectedly discovers a mysterious artifact that changes everything.',
            type: 'beginning',
          },
          {
            text: 'The challenges grow increasingly difficult as the hero struggles to master their new powers.',
            type: 'middle',
          },
          {
            text: 'In a crucial moment, the hero confronts the ultimate evil in an epic battle.',
            type: 'climax',
          },
          {
            text: 'After the battle, the hero realizes the true meaning of their journey.',
            type: 'falling_action',
          },
          {
            text: 'Finally, peace is restored and the hero finds their place in the world.',
            type: 'resolution',
          },
        ],
      },
    } as ProcessedText;
  });

  describe('analyzePlot', () => {
    it('should analyze plot structure from processed text', async () => {
      const result = await plotAnalyzer.analyzePlot(mockProcessedText);

      expect(result.plotArcs).toBeDefined();
      expect(result.structure).toBeDefined();
      expect(result.pacing).toBeDefined();
      expect(result.coherence).toBeDefined();

      // Check plot arcs
      expect(result.plotArcs.length).toBe(2); // main quest and personal journey
      const mainArc = result.plotArcs.find(arc => arc.name === 'main quest');
      expect(mainArc).toBeDefined();
      expect(mainArc?.plotPoints.length).toBeGreaterThan(0);
      expect(mainArc?.tension.length).toBe(mockProcessedText.temporalFlow.stages.length);
    });

    it('should identify plot points with correct types', async () => {
      const result = await plotAnalyzer.analyzePlot(mockProcessedText);
      const plotPoints = result.plotArcs[0].plotPoints;

      // Verify plot point types are identified correctly
      const types = plotPoints.map(point => point.type);
      expect(types).toContain('inciting_incident');
      expect(types).toContain('rising_action');
      expect(types).toContain('climax');
      expect(types).toContain('falling_action');
      expect(types).toContain('resolution');

      // Check specific plot points
      const incitingIncident = plotPoints.find(point => point.type === 'inciting_incident');
      expect(incitingIncident?.context).toContain('unexpectedly discovers');

      const climax = plotPoints.find(point => point.type === 'climax');
      expect(climax?.context).toContain('crucial moment');
    });

    it('should calculate plot structure metrics correctly', async () => {
      const result = await plotAnalyzer.analyzePlot(mockProcessedText);
      const { structure } = result;

      expect(structure.completeness).toBeGreaterThan(0);
      expect(structure.completeness).toBeLessThanOrEqual(1);
      expect(structure.balance).toBeGreaterThan(0);
      expect(structure.balance).toBeLessThanOrEqual(1);
      expect(structure.complexity).toBeGreaterThan(0);
      expect(structure.complexity).toBeLessThanOrEqual(1);
    });
  });

  describe('plot arc analysis', () => {
    it('should identify plot arc types correctly', async () => {
      const result = await plotAnalyzer.analyzePlot(mockProcessedText);

      const mainArc = result.plotArcs.find(arc => arc.name === 'main quest');
      const personalArc = result.plotArcs.find(arc => arc.name === 'personal journey');

      expect(mainArc).toBeDefined();
      expect(personalArc).toBeDefined();
      expect(mainArc?.tension.length).toBeGreaterThan(0);
      expect(personalArc?.tension.length).toBeGreaterThan(0);
    });

    it('should calculate tension progression', async () => {
      const result = await plotAnalyzer.analyzePlot(mockProcessedText);
      const mainArc = result.plotArcs[0];

      expect(mainArc.tension.length).toBe(mockProcessedText.temporalFlow.stages.length);

      // Tension should peak around climax
      const climaxIndex = Math.floor(mainArc.tension.length / 2);
      expect(mainArc.tension[climaxIndex]).toBeGreaterThan(mainArc.tension[0]);
      expect(mainArc.tension[climaxIndex]).toBeGreaterThan(
        mainArc.tension[mainArc.tension.length - 1]
      );
    });

    it('should analyze resolution strength', async () => {
      const result = await plotAnalyzer.analyzePlot(mockProcessedText);
      const mainArc = result.plotArcs[0];

      expect(mainArc.resolution).toBeGreaterThan(0);
      expect(mainArc.resolution).toBeLessThanOrEqual(1);
    });
  });

  describe('pacing analysis', () => {
    it('should analyze pacing metrics', async () => {
      const result = await plotAnalyzer.analyzePlot(mockProcessedText);
      const { pacing } = result;

      expect(pacing.overall).toBeGreaterThan(0);
      expect(pacing.overall).toBeLessThanOrEqual(1);
      expect(pacing.consistency).toBeGreaterThan(0);
      expect(pacing.consistency).toBeLessThanOrEqual(1);
      expect(pacing.progression.length).toBe(mockProcessedText.temporalFlow.stages.length);
    });

    it('should identify pacing variations', async () => {
      const result = await plotAnalyzer.analyzePlot(mockProcessedText);
      const { progression } = result.pacing;

      // Pacing should vary throughout the story
      const hasVariation = progression.some((pace, i) => {
        return i > 0 && Math.abs(pace - progression[i - 1]) > 0.1;
      });
      expect(hasVariation).toBe(true);
    });
  });

  describe('coherence analysis', () => {
    it('should calculate overall coherence', async () => {
      const result = await plotAnalyzer.analyzePlot(mockProcessedText);

      expect(result.coherence).toBeGreaterThan(0);
      expect(result.coherence).toBeLessThanOrEqual(1);
    });

    it('should validate plot point progression', async () => {
      const result = await plotAnalyzer.analyzePlot(mockProcessedText);
      const mainArc = result.plotArcs[0];

      // Check if plot points follow logical order
      const points = mainArc.plotPoints.sort((a, b) => a.position - b.position);
      const isValidProgression = points.every((point, i) => {
        if (i === 0) return true;
        const prevType = points[i - 1].type;
        const currentType = point.type;
        return (
          ['rising_action', 'climax', 'falling_action', 'resolution'].indexOf(currentType) >=
          ['rising_action', 'climax', 'falling_action', 'resolution'].indexOf(prevType)
        );
      });

      expect(isValidProgression).toBe(true);
    });
  });

  describe('related elements analysis', () => {
    it('should identify related characters and themes', async () => {
      const result = await plotAnalyzer.analyzePlot(mockProcessedText);
      const plotPoints = result.plotArcs[0].plotPoints;

      const hasRelatedElements = plotPoints.some(point => point.relatedElements.length > 0);
      expect(hasRelatedElements).toBe(true);

      const relatedElements = plotPoints
        .flatMap(point => point.relatedElements)
        .map(el => el.element);
      expect(relatedElements).toContain('Hero');
    });
  });

  describe('edge cases and error handling', () => {
    it('should handle empty processed text', async () => {
      const emptyProcessedText = {
        elements: {
          plotDynamics: [],
          characters: [],
          themes: [],
        },
        temporalFlow: {
          stages: [],
        },
      } as ProcessedText;

      const result = await plotAnalyzer.analyzePlot(emptyProcessedText);
      expect(result.plotArcs).toHaveLength(0);
      expect(result.coherence).toBe(0);
    });

    it('should handle missing plot points', async () => {
      mockProcessedText.temporalFlow.stages = [
        {
          text: 'A story without clear plot points.',
          type: 'middle',
        },
      ];

      const result = await plotAnalyzer.analyzePlot(mockProcessedText);
      expect(result.structure.completeness).toBeLessThan(0.5);
    });

    it('should handle malformed text in stages', async () => {
      mockProcessedText.temporalFlow.stages.push({
        text: undefined as unknown as string,
        type: 'malformed',
      });

      const result = await plotAnalyzer.analyzePlot(mockProcessedText);
      expect(result.plotArcs).toBeDefined();
      // Should not throw and should still analyze other valid stages
      expect(result.coherence).toBeGreaterThan(0);
    });
  });

  describe('plot complexity analysis', () => {
    it('should analyze plot complexity based on interconnections', async () => {
      const result = await plotAnalyzer.analyzePlot(mockProcessedText);

      expect(result.structure.complexity).toBeGreaterThan(0);
      expect(result.structure.complexity).toBeLessThanOrEqual(1);
    });

    it('should consider multiple plot arcs in complexity calculation', async () => {
      // Add another plot arc
      mockProcessedText.elements.plotDynamics.push({
        text: 'side quest',
        context: 'An additional subplot',
      });

      const result = await plotAnalyzer.analyzePlot(mockProcessedText);
      const resultWithExtra = await plotAnalyzer.analyzePlot(mockProcessedText);

      expect(resultWithExtra.structure.complexity).toBeGreaterThan(result.structure.complexity);
    });
  });

  describe('tension analysis', () => {
    it('should identify high tension points', async () => {
      mockProcessedText.temporalFlow.stages[2].text =
        'In an intense and dramatic confrontation, the hero faces their greatest challenge.';

      const result = await plotAnalyzer.analyzePlot(mockProcessedText);
      const climaxTension = result.plotArcs[0].tension[2];

      expect(climaxTension).toBeGreaterThan(0.7);
    });

    it('should identify low tension points', async () => {
      mockProcessedText.temporalFlow.stages[4].text =
        'In the peaceful aftermath, everything returns to normal.';

      const result = await plotAnalyzer.analyzePlot(mockProcessedText);
      const resolutionTension = result.plotArcs[0].tension[4];

      expect(resolutionTension).toBeLessThan(0.5);
    });
  });
});
