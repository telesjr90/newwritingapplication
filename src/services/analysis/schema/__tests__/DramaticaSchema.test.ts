import DramaticaSchema, { ComplexityLevel } from '../DramaticaSchema';

describe('DramaticaSchema', () => {
  let schema: DramaticaSchema;

  beforeEach(() => {
    schema = new DramaticaSchema();
  });

  describe('class management', () => {
    it('should initialize with all required classes', () => {
      expect(schema['classes'].size).toBe(4);
      expect(Array.from(schema['classes'].keys())).toEqual([
        'Psychology',
        'Physics',
        'Universe',
        'Mind',
      ]);
    });

    it('should have correct elements for Psychology class', () => {
      const psychologyClass = schema['classes'].get('Psychology');
      expect(psychologyClass).toBeDefined();
      expect(psychologyClass?.elements).toHaveLength(4);
      expect(psychologyClass?.elements.map(e => e.name)).toEqual([
        'Logic',
        'Feeling',
        'Conscious',
        'Subconscious',
      ]);
    });

    it('should have correct complexity levels', () => {
      expect(schema['classes'].get('Psychology')?.complexityLevels).toBe(3);
      expect(schema['classes'].get('Physics')?.complexityLevels).toBe(2);
      expect(schema['classes'].get('Universe')?.complexityLevels).toBe(2);
      expect(schema['classes'].get('Mind')?.complexityLevels).toBe(3);
    });
  });

  describe('element relationships', () => {
    it('should have correct relationships for Psychology elements', () => {
      const psychologyClass = schema['classes'].get('Psychology');
      const logic = psychologyClass?.elements.find(e => e.name === 'Logic');
      expect(logic?.relationships).toEqual(['Feeling', 'Conscious', 'Subconscious']);
    });

    it('should have correct relationships for Physics elements', () => {
      const physicsClass = schema['classes'].get('Physics');
      const action = physicsClass?.elements.find(e => e.name === 'Action');
      expect(action?.relationships).toEqual(['Decision', 'Inertia', 'Energy']);
    });

    it('should have correct relationships for Universe elements', () => {
      const universeClass = schema['classes'].get('Universe');
      const space = universeClass?.elements.find(e => e.name === 'Space');
      expect(space?.relationships).toEqual(['Time', 'Static', 'Dynamic']);
    });

    it('should have correct relationships for Mind elements', () => {
      const mindClass = schema['classes'].get('Mind');
      const knowledge = mindClass?.elements.find(e => e.name === 'Knowledge');
      expect(knowledge?.relationships).toEqual(['Thought', 'Memory', 'Projection']);
    });
  });

  describe('quad validation', () => {
    it('should validate valid Psychology quad', () => {
      const validQuad = ['Logic', 'Feeling', 'Conscious', 'Subconscious'];
      expect(schema.validateQuad(validQuad)).toBe(true);
    });

    it('should validate valid Physics quad', () => {
      const validQuad = ['Action', 'Decision', 'Inertia', 'Energy'];
      expect(schema.validateQuad(validQuad)).toBe(true);
    });

    it('should reject invalid quad size', () => {
      const invalidQuad = ['Logic', 'Feeling', 'Conscious'];
      expect(schema.validateQuad(invalidQuad)).toBe(false);
    });

    it('should reject mixed elements from different classes', () => {
      const invalidQuad = ['Logic', 'Action', 'Space', 'Knowledge'];
      expect(schema.validateQuad(invalidQuad)).toBe(false);
    });

    it('should reject invalid element names', () => {
      const invalidQuad = ['Logic', 'Feeling', 'Invalid1', 'Invalid2'];
      expect(schema.validateQuad(invalidQuad)).toBe(false);
    });
  });

  describe('element queries', () => {
    it('should get element class correctly', () => {
      expect(schema.getElementClass('Logic')).toBe('Psychology');
      expect(schema.getElementClass('Action')).toBe('Physics');
      expect(schema.getElementClass('Space')).toBe('Universe');
      expect(schema.getElementClass('Knowledge')).toBe('Mind');
      expect(schema.getElementClass('Invalid')).toBeUndefined();
    });

    it('should get element details correctly', () => {
      const logic = schema.getElement('Logic');
      expect(logic).toBeDefined();
      expect(logic?.name).toBe('Logic');
      expect(logic?.description).toBe('Rational thought processes');
      expect(logic?.complexityLevel).toBe(ComplexityLevel.BASIC);
    });

    it('should return undefined for invalid element', () => {
      expect(schema.getElement('Invalid')).toBeUndefined();
    });
  });

  describe('serialization', () => {
    it('should serialize to JSON correctly', () => {
      const json = schema.toJSON();
      expect(json).toHaveProperty('classes');
      expect(Object.keys(json.classes)).toHaveLength(4);
      expect(json.classes).toHaveProperty('Psychology');
      expect(json.classes).toHaveProperty('Physics');
    });

    it('should deserialize from JSON correctly', () => {
      const json = schema.toJSON();
      const newSchema = DramaticaSchema.fromJSON(json);

      expect(newSchema['classes'].size).toBe(4);
      expect(newSchema.getElement('Logic')).toEqual(schema.getElement('Logic'));
    });

    it('should handle missing optional fields during deserialization', () => {
      const minimalJson = {
        classes: {
          Test: {
            elements: [{ name: 'TestElement' }],
            complexityLevels: 1,
          },
        },
      };

      const newSchema = DramaticaSchema.fromJSON(minimalJson);
      const element = newSchema.getElement('TestElement');

      expect(element).toBeDefined();
      expect(element?.relationships).toEqual([]);
      expect(element?.examples).toEqual([]);
      expect(element?.complexityLevel).toBe(ComplexityLevel.BASIC);
    });
  });
});
