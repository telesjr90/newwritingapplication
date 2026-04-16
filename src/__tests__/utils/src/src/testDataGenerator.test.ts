import { TestDataGenerator } from '../core/testDataGenerator';

describe('TestDataGenerator', () => {
  it('generates valid domain data', () => {
    const domain = TestDataGenerator.generateDomain('test1');
    
    expect(domain.id).toBe('test1');
    expect(domain.name).toBe('Domain test1');
    expect(domain.attributes.complexity).toBeGreaterThanOrEqual(0);
    expect(domain.attributes.complexity).toBeLessThanOrEqual(1);
    expect(domain.metrics.stability).toBeGreaterThanOrEqual(0.5);
    expect(domain.metrics.stability).toBeLessThanOrEqual(1);
  });

  it('generates valid process data', () => {
    const process = TestDataGenerator.generateProcess('test1', ['parent1']);
    
    expect(process.id).toBe('test1');
    expect(process.parentIds).toContain('parent1');
    expect(process.attributes.duration).toBeGreaterThanOrEqual(0);
    expect(process.attributes.complexity).toBeGreaterThanOrEqual(0);
    expect(process.attributes.complexity).toBeLessThanOrEqual(1);
  });

  it('generates valid belief data', () => {
    const belief = TestDataGenerator.generateBelief('test1');
    
    expect(belief.id).toBe('test1');
    expect(belief.certainty).toBeGreaterThanOrEqual(0.6);
    expect(belief.certainty).toBeLessThanOrEqual(1);
    expect(['high', 'medium']).toContain(belief.attributes.priority);
  });

  it('generates large dataset with correct counts', () => {
    const data = TestDataGenerator.generateLargeDataset(10, 5, 3);
    
    expect(data.domains).toHaveLength(10);
    expect(data.processes).toHaveLength(5);
    expect(data.beliefs).toHaveLength(3);
    expect(data.processEdges.length).toBeGreaterThan(0);
    expect(data.beliefEdges.length).toBeGreaterThan(0);
  });

  it('generates valid relationships between domains', () => {
    const data = TestDataGenerator.generateLargeDataset(5, 2, 2);
    
    data.domains.forEach(domain => {
      domain.relationships.forEach(relationId => {
        expect(data.domains.some(d => d.id === relationId)).toBe(true);
      });
    });
  });

  it('generates valid process edges', () => {
    const data = TestDataGenerator.generateLargeDataset(5, 5, 2);
    
    data.processEdges.forEach(edge => {
      expect(data.processes.some(p => p.id === edge.source)).toBe(true);
      expect(data.processes.some(p => p.id === edge.target)).toBe(true);
    });
  });
}); 