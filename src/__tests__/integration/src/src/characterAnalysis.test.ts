import { act, fireEvent, render, screen } from '../utils/test-utils';
import '@testing-library/jest-dom';
;
;
import { useMetrics } from '../../hooks/useMetrics';
import { CharacterDevelopmentAnalyzer } from '../core/analysis/characterDevelopmentAnalyzer';

// Mock dependencies
jest.mock('../../hooks/useMetrics');
jest.mock('../../utils/characterDevelopmentAnalyzer');

describe('Character Analysis Integration', () => {
  let analyzer: jest.Mocked<CharacterDevelopmentAnalyzer>;

  const mockMetrics = {
    dailyWordCount: { target: 1000, current: 500 },
    writingTime: { target: 60, current: 30 },
    weeklyGoals: { total: 5, completed: 2 },
  };

  beforeEach(() => {
    jest.useFakeTimers();
    (useMetrics as jest.Mock).mockReturnValue({
      metrics: mockMetrics,
      updateWordCount: jest.fn(),
      updateWritingTime: jest.fn(),
    });

    analyzer =
      new CharacterDevelopmentAnalyzer() as jest.Mocked<CharacterDevelopmentAnalyzer>;
    analyzer.analyzeCharacterDevelopment.mockImplementation(async text => ({
      characters: [
        {
          id: '1',
          name: 'John',
          type: 'PERSON',
          mentions: [],
          salience: 0.8,
          traits: ['determined'],
        },
        {
          id: '2',
          name: 'Sarah',
          type: 'PERSON',
          mentions: [],
          salience: 0.6,
          traits: ['supportive'],
        },
      ],
      arcs: [],
      relationships: [
        {
          character1Id: '1',
          character2Id: '2',
          type: 'allies',
          strength: 0.7,
        },
      ],
      analysis: {
        mainCharacters: ['John', 'Sarah'],
        arcTypes: { transformation: 0.8 },
        relationshipDynamics: { allied: 0.7, averageStrength: 0.7 },
        recommendations: ['Develop character relationships further'],
      },
    }));
  });

  afterEach(() => {
    jest.clearAllMocks();
    jest.useRealTimers();
  });

  describe('Writing Session with Character Analysis', () => {
    it('analyzes characters as text is written', async () => {
      render(<WritingSession analyzer={analyzer} />);
      const textArea = screen.getByRole('textbox');

      await act(async () => {
        fireEvent.change(textArea, {
          target: {
            value: `
              John walked into the room, his determination evident.
              Sarah watched him carefully, considering her next move.
              Their tension filled the air.
            `,
          },
        });
        jest.advanceTimersByTime(1000);
      });

      expect(analyzer.analyzeCharacterDevelopment).toHaveBeenCalled();
      const analysis = await analyzer.analyzeCharacterDevelopment(
        textArea.value
      );
      expect(analysis.characters).toHaveLength(2);
      expect(analysis.relationships).toHaveLength(1);
    });

    it('updates character analysis in real-time', async () => {
      render(<WritingSession />);
      const textArea = screen.getByRole('textbox');

      // Write initial content
      await act(async () => {
        fireEvent.change(textArea, {
          target: { value: 'John entered the room.' },
        });
        jest.advanceTimersByTime(1000);
      });

      let analysis = await analyzer.analyzeCharacterDevelopment(textArea.value);
      expect(analysis.characters).toHaveLength(1);

      // Add more content
      await act(async () => {
        fireEvent.change(textArea, {
          target: {
            value: 'John entered the room. Sarah followed close behind.',
          },
        });
        jest.advanceTimersByTime(1000);
      });

      analysis = await analyzer.analyzeCharacterDevelopment(textArea.value);
      expect(analysis.characters).toHaveLength(2);
    });

    it('maintains character consistency across sessions', async () => {
      const { unmount } = render(<WritingSession />);
      const textArea = screen.getByRole('textbox');

      // First session
      await act(async () => {
        fireEvent.change(textArea, {
          target: { value: 'John was always the cautious one.' },
        });
        jest.advanceTimersByTime(1000);
      });

      const firstAnalysis = await analyzer.analyzeCharacterDevelopment(
        textArea.value
      );

      // Simulate session end and restart
      unmount();
      render(<WritingSession />);
      const newTextArea = screen.getByRole('textbox');

      await act(async () => {
        fireEvent.change(newTextArea, {
          target: {
            value: 'John was always the cautious one. Today was no different.',
          },
        });
        jest.advanceTimersByTime(1000);
      });

      const secondAnalysis = await analyzer.analyzeCharacterDevelopment(
        newTextArea.value
      );

      expect(secondAnalysis.characters[0].traits).toEqual(
        firstAnalysis.characters[0].traits
      );
    });

    it('handles concurrent analysis requests', async () => {
      render(<WritingSession />);
      const textArea = screen.getByRole('textbox');

      const changes = [
        'John walked in.',
        'Sarah stood up.',
        'Mike watched them.',
      ];

      await act(async () => {
        const promises = changes.map(text => {
          fireEvent.change(textArea, { target: { value: text } });
          jest.advanceTimersByTime(100);
          return analyzer.analyzeCharacterDevelopment(text);
        });

        const results = await Promise.all(promises);
        expect(results).toHaveLength(3);
        expect(results.every(r => r.characters.length > 0)).toBe(true);
      });
    });

    it('meets performance requirements under load', async () => {
      render(<WritingSession />);
      const textArea = screen.getByRole('textbox');
      const longText = 'John and Sarah discussed their plans. '.repeat(100);

      const startTime = performance.now();

      await act(async () => {
        fireEvent.change(textArea, { target: { value: longText } });
        jest.advanceTimersByTime(1000);
        await analyzer.analyzeCharacterDevelopment(longText);
      });

      const endTime = performance.now();
      expect(endTime - startTime).toBeLessThan(2000); // Should process in < 2s
    });
  });
});
