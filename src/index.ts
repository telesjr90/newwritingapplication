import { BeliefAnalysisSystem } from './components/BeliefAnalysisSystem';
import { PerformanceMonitor } from './utils/performance/PerformanceMonitor';
import { SecurityContext } from './utils/security/SecurityContext';
import { ResourceOptimizer } from './utils/performance/ResourceOptimizer';

async function main() {
  console.log('Starting Belief Analysis System...');

  try {
    // Initialize core components
    const performance = new PerformanceMonitor();
    const security = new SecurityContext();
    const resources = new ResourceOptimizer();

    // Create the system
    const system = new BeliefAnalysisSystem({
      performance,
      security,
      resources
    });

    // Set up performance monitoring
    performance.subscribe(metric => {
      if (metric.type === 'memory' && metric.value > 90) {
        console.warn('High memory usage detected');
      }
    });

    // Sample test data
    const testData = {
      beliefs: [
        { 
          id: 'b1', 
          type: 'core',
          strength: 0.9,
          context: { domain: 'science', confidence: 0.8 }
        },
        { 
          id: 'b2',
          type: 'derived',
          strength: 0.7,
          context: { domain: 'science', confidence: 0.6 }
        }
      ],
      relations: [
        {
          id: 'r1',
          sourceId: 'b1',
          targetId: 'b2',
          type: 'supports',
          strength: 0.8
        }
      ]
    };

    // Load test data
    await system.loadBeliefData(testData);
    console.log('Test data loaded successfully');

    // Run initial analysis
    const analysis = await system.analyze(testData.beliefs, testData.relations);
    console.log('Initial analysis complete:', analysis);

    return {
      system,
      performance,
      security,
      resources
    };
  } catch (error) {
    console.error('Failed to start system:', error);
    throw error;
  }
}

// Start the application
if (require.main === module) {
  main()
    .then(() => console.log('Application started successfully'))
    .catch(error => {
      console.error('Application failed to start:', error);
      process.exit(1);
    });
}

export { main }; 