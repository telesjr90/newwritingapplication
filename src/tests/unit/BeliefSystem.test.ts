import { BeliefAnalysisSystem } from '../../components/BeliefAnalysisSystem';
import { PerformanceMonitor } from '../core/performance/PerformanceMonitor';
import { SecurityContext } from '../core/security/SecurityContext';
import { ResourceOptimizer } from '../core/performance/ResourceOptimizer';

describe('BeliefAnalysisSystem', () => {
  let system: BeliefAnalysisSystem;
  let performance: PerformanceMonitor;
  let security: SecurityContext;
  let resources: ResourceOptimizer;

  beforeEach(() => {
    performance = new PerformanceMonitor();
    security = new SecurityContext();
    resources = new ResourceOptimizer();
    
    system = new BeliefAnalysisSystem({
      performance,
      security,
      resources
    });
  });

  afterEach(() => {
    system.dispose();
  });

  test('initializes successfully', () => {
    expect(system).toBeDefined();
  });

  test('loads belief data', async () => {
    const testData = {
      beliefs: [
        { 
          id: 'b1', 
          type: 'core',
          strength: 0.9,
          context: { domain: 'science', confidence: 0.8 }
        }
      ],
      relations: []
    };

    await system.loadBeliefData(testData);
    const result = await system.analyze(testData.beliefs, testData.relations);
    expect(result).toBeDefined();
  });
}); 