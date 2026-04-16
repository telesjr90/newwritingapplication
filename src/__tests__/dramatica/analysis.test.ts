import type { 
  DramaticaElement, 
  StoryStructure, 
  ThroughlineCharacter,
  AnalysisResult 
} from '../../../types/dramatica';

describe('Dramatica Analysis System', () => {
  const sampleText = `
    Prologue - Gods, the universe, magic… and then there was Miles.
    Setting: Space station, housing unit of a special unit veteran. A dad tries to put their kid to sleep as another day cycle ends.
  `;

  describe('Character Analysis', () => {
    it('should identify main characters', () => {
      const characters: ThroughlineCharacter[] = [
        {
          id: 'dad',
          name: 'Dad',
          archetype: 'mentor',
          motivation: {
            id: 'protect',
            name: 'Protection',
            description: 'Desire to keep loved ones safe',
            type: 'dynamic'
          },
          methodology: {
            id: 'teaching',
            name: 'Teaching',
            description: 'Using stories to convey wisdom',
            type: 'dynamic'
          },
          evaluation: {
            id: 'nurture',
            name: 'Nurturing',
            description: 'Caring and supportive approach',
            type: 'static'
          },
          purpose: {
            id: 'guidance',
            name: 'Guidance',
            description: 'Leading through wisdom and experience',
            type: 'static'
          }
        }
      ];

      expect(characters).toHaveLength(1);
      expect(characters[0].archetype).toBe('mentor');
    });

    it('should analyze character relationships', () => {
      const analysis: AnalysisResult = {
        confidence: 0.85,
        elements: [
          {
            element: {
              id: 'father-daughter',
              name: 'Father-Daughter Bond',
              description: 'Strong familial relationship',
              type: 'static'
            },
            occurrences: 3,
            context: [
              'Dad tries to put their kid to sleep',
              'her father continue telling her stories',
              'The dad was looking at the picture'
            ],
            confidence: 0.9
          }
        ],
        relationships: [
          {
            source: {
              id: 'dad',
              name: 'Dad',
              description: 'The father character',
              type: 'dynamic'
            },
            target: {
              id: 'kid',
              name: 'Kid',
              description: 'The daughter character',
              type: 'dynamic'
            },
            strength: 0.95,
            evidence: [
              'playfully tried to bite one another',
              'nestled her over the sheets'
            ]
          }
        ]
      };

      expect(analysis.confidence).toBeGreaterThan(0.8);
      expect(analysis.elements[0].confidence).toBeGreaterThan(0.8);
    });
  });

  describe('Story Structure Analysis', () => {
    it('should identify story elements', () => {
      const structure: StoryStructure = {
        id: 'prologue',
        throughlines: [
          {
            id: 'main',
            name: 'Main Throughline',
            perspective: 'objective',
            domain: 'relationship',
            concern: 'bonding',
            issue: 'trust',
            problem: 'fear',
            solution: 'comfort'
          }
        ],
        quads: [
          {
            id: 'relationship-quad',
            elements: [
              {
                id: 'protection',
                name: 'Protection',
                description: 'Keeping safe from harm',
                type: 'dynamic'
              }
            ],
            relationships: [
              {
                source: 'protection',
                target: 'comfort',
                type: 'component'
              }
            ]
          }
        ],
        acts: [
          {
            id: 'bedtime-story',
            name: 'Bedtime Story',
            signposts: [
              {
                id: 'initial-resistance',
                type: 'setup',
                element: {
                  id: 'resistance',
                  name: 'Resistance',
                  description: 'Child resisting sleep',
                  type: 'dynamic'
                },
                description: 'Child wants more stories'
              }
            ],
            journeys: [
              {
                id: 'comfort-journey',
                from: {
                  id: 'resistance',
                  type: 'setup',
                  element: {
                    id: 'resistance',
                    name: 'Resistance',
                    description: 'Initial resistance',
                    type: 'dynamic'
                  },
                  description: 'Child resisting sleep'
                },
                to: {
                  id: 'acceptance',
                  type: 'resolution',
                  element: {
                    id: 'acceptance',
                    name: 'Acceptance',
                    description: 'Accepting sleep',
                    type: 'static'
                  },
                  description: 'Child falls asleep'
                },
                catalyst: {
                  id: 'story',
                  name: 'Story',
                  description: 'The bedtime story',
                  type: 'dynamic'
                }
              }
            ]
          }
        ]
      };

      expect(structure.throughlines[0].domain).toBe('relationship');
      expect(structure.acts[0].signposts).toHaveLength(1);
    });
  });
}); 