# Belief Analysis System Usage Examples

## Basic Usage

### Initializing the System
```typescript
import { BeliefAnalysisSystem } from './components/BeliefAnalysisSystem';
import { PerformanceMonitor } from './utils/performance/PerformanceMonitor';
import { SecurityContext } from './utils/security/SecurityContext';

// Initialize core components
const performance = new PerformanceMonitor();
const security = new SecurityContext();

// Create the system
const system = new BeliefAnalysisSystem({
  performance,
  security
});

// Start monitoring
performance.subscribe(metric => {
  if (metric.type === 'memory' && metric.value > 90) {
    console.warn('High memory usage detected');
  }
});
```

### Loading and Analyzing Data
```typescript
// Sample belief data
const beliefData = {
  beliefs: [
    { id: 'b1', content: 'Core belief', confidence: 0.8 },
    { id: 'b2', content: 'Related belief', confidence: 0.7 }
  ],
  relations: [
    { source: 'b1', target: 'b2', strength: 0.6 }
  ]
};

// Load data
await system.loadBeliefData(beliefData);

// Analyze patterns
const patterns = await system.analyzePatterns();
console.log('Detected patterns:', patterns);

// Identify hierarchy
const hierarchy = await system.identifyHierarchy();
console.log('Belief hierarchy:', hierarchy);

// Detect cognitive dissonance
const dissonance = await system.detectDissonance();
console.log('Cognitive dissonance:', dissonance);
```

### Real-time Updates
```typescript
// Subscribe to updates
const unsubscribe = system.onBeliefUpdate(update => {
  console.log('Belief updated:', update);
  refreshVisualization();
});

// Update a belief
await system.updateBelief('b1', { 
  confidence: 0.85,
  metadata: { lastModified: Date.now() }
});

// Later: unsubscribe from updates
unsubscribe();
```

## Visualization Components

### Basic Graph Visualization
```typescript
import { BeliefGraph } from './components/analysis/BeliefGraph';
import { BeliefGraphRenderer } from './components/analysis/BeliefGraphRenderer';

function AnalysisView() {
  const [data, setData] = useState(null);
  
  useEffect(() => {
    async function loadData() {
      const graphData = await system.getGraphData();
      setData(graphData);
    }
    loadData();
  }, []);

  return (
    <BeliefGraph
      data={data}
      width={800}
      height={600}
      options={{
        enableZoom: true,
        clustering: true,
        physics: {
          enabled: true,
          stabilization: true
        }
      }}
      onNodeClick={(node) => {
        console.log('Selected node:', node);
      }}
    />
  );
}
```

### Interactive Controls
```typescript
function GraphControls() {
  const graphRef = useRef();

  const handleZoomIn = () => {
    graphRef.current.zoomIn(0.5);
  };

  const handleClusterToggle = () => {
    graphRef.current.toggleClustering();
  };

  return (
    <div className="graph-controls">
      <button onClick={handleZoomIn}>Zoom In</button>
      <button onClick={() => graphRef.current.zoomOut(0.5)}>Zoom Out</button>
      <button onClick={handleClusterToggle}>Toggle Clustering</button>
      <button onClick={() => graphRef.current.resetView()}>Reset View</button>
    </div>
  );
}
```

## Performance Optimization

### Resource Management
```typescript
import { ResourceOptimizer } from './utils/performance/ResourceOptimizer';
import { CacheManager } from './utils/performance/CacheManager';

// Initialize resource management
const resources = new ResourceOptimizer({
  maxConcurrentLoads: 5,
  cacheSize: 50 * 1024 * 1024, // 50MB
  lazyLoadDistance: 100
});

// Set up caching
const cache = new CacheManager({
  strategy: 'lru',
  maxSize: 100 * 1024 * 1024, // 100MB
  ttl: 3600000 // 1 hour
});

// Load and cache resources
async function loadResources() {
  // Load images with priority
  await resources.loadResource('large-graph.png', 'image', {
    priority: 1,
    metadata: { type: 'visualization' }
  });

  // Cache computation results
  const result = await expensiveComputation();
  cache.set('computation-result', result, {
    ttl: 300000 // 5 minutes
  });
}
```

### Performance Monitoring
```typescript
import { PerformanceMonitor } from './utils/performance/PerformanceMonitor';

const monitor = new PerformanceMonitor({
  sampleInterval: 1000,
  alertThresholds: {
    cpu: 80,
    memory: 90,
    fps: 30
  }
});

// Subscribe to performance alerts
monitor.subscribe(metric => {
  if (metric.type === 'cpu' && metric.value > 80) {
    console.warn('High CPU usage detected');
    optimizeOperations();
  }
});

// Track operation performance
async function trackedOperation() {
  const start = performance.now();
  
  try {
    await system.analyzePatterns();
  } finally {
    const duration = performance.now() - start;
    monitor.recordMetric('pattern-analysis', duration);
  }
}
```

## Security Implementation

### Authentication and Authorization
```typescript
import { SecurityContext } from './utils/security/SecurityContext';

const security = new SecurityContext();

// User authentication
async function authenticateUser(credentials) {
  const token = await security.createSession(credentials);
  
  // Store token securely
  sessionStorage.setItem('auth-token', token);
  
  return token;
}

// Secure operations
async function updateBelief(beliefId, updates) {
  const token = sessionStorage.getItem('auth-token');
  
  if (!token) {
    throw new Error('Authentication required');
  }
  
  await system.updateBelief(beliefId, updates, token);
}
```

### Audit Logging
```typescript
import { AuditLogger } from './utils/security/AuditLogger';

const logger = new AuditLogger({
  enableConsole: true,
  enableFileLogging: true,
  logPath: './logs/audit',
  retentionDays: 90
});

// Log security events
logger.log('security', 'user-action', {
  userId: 'user123',
  action: 'belief-update',
  details: {
    beliefId: 'b1',
    changes: { confidence: 0.85 }
  }
});

// Monitor security events
logger.subscribe(entry => {
  if (entry.category === 'security' && entry.metadata?.alert) {
    notifySecurityTeam(entry);
  }
});
```

## Error Handling

### Graceful Recovery
```typescript
async function robustOperation() {
  const maxRetries = 3;
  let attempts = 0;
  
  while (attempts < maxRetries) {
    try {
      await system.analyzePatterns();
      break;
    } catch (error) {
      attempts++;
      
      if (attempts === maxRetries) {
        console.error('Operation failed after max retries:', error);
        throw error;
      }
      
      // Exponential backoff
      await new Promise(resolve => 
        setTimeout(resolve, Math.pow(2, attempts) * 1000)
      );
    }
  }
}
```

## Advanced Usage Examples

### Pattern Recognition and Analysis
```typescript
import { PatternRecognitionModel } from './utils/analysis/PatternRecognitionModel';
import { BeliefClusteringEngine } from './utils/analysis/BeliefClusteringEngine';

// Initialize analysis components
const patternModel = new PatternRecognitionModel({
  minConfidence: 0.7,
  maxPatternSize: 5,
  temporalWeight: 0.3
});

const clustering = new BeliefClusteringEngine({
  algorithm: 'hierarchical',
  distanceMetric: 'cosine',
  clusterThreshold: 0.6
});

// Advanced pattern analysis
async function analyzeBeliefPatterns() {
  const beliefs = await system.getBeliefData();
  
  // Find temporal patterns
  const temporalPatterns = await patternModel.findTemporalPatterns(beliefs, {
    timeWindow: '7d',
    minOccurrences: 3
  });

  // Cluster related beliefs
  const clusters = await clustering.clusterBeliefs(beliefs.beliefs, {
    features: ['content', 'confidence', 'metadata.category'],
    weights: [0.5, 0.3, 0.2]
  });

  return {
    patterns: temporalPatterns,
    clusters: clusters,
    metadata: {
      timestamp: Date.now(),
      confidence: patternModel.getConfidenceScore()
    }
  };
}
```

### Complex Graph Operations
```typescript
import { BeliefGraphOptimizer } from './components/analysis/BeliefGraphOptimizer';

// Initialize graph optimizer
const optimizer = new BeliefGraphOptimizer({
  layout: 'force-directed',
  physics: {
    springLength: 100,
    springCoeff: 0.0008,
    gravity: -1.2,
    theta: 0.8
  }
});

// Advanced graph manipulation
function EnhancedGraphView() {
  const [graphState, setGraphState] = useState({
    nodes: [],
    edges: [],
    clusters: [],
    layout: 'default'
  });

  useEffect(() => {
    async function optimizeGraph() {
      const data = await system.getGraphData();
      
      // Apply layout optimization
      const optimizedLayout = await optimizer.optimizeLayout(data, {
        iterations: 1000,
        quality: 'best',
        stabilization: true
      });

      // Apply edge bundling
      const bundledEdges = await optimizer.bundleEdges(optimizedLayout.edges, {
        bundlingStrength: 0.7,
        cycles: 6
      });

      // Apply clustering
      const clusters = await optimizer.clusterNodes(optimizedLayout.nodes, {
        method: 'modularity',
        resolution: 1.0
      });

      setGraphState({
        nodes: optimizedLayout.nodes,
        edges: bundledEdges,
        clusters,
        layout: 'optimized'
      });
    }

    optimizeGraph();
  }, []);

  return (
    <BeliefGraph
      data={graphState}
      width={1200}
      height={800}
      options={{
        enableZoom: true,
        clustering: true,
        physics: {
          enabled: true,
          stabilization: true,
          hierarchicalRepulsion: {
            nodeDistance: 120
          }
        },
        edges: {
          smooth: {
            type: 'continuous',
            forceDirection: 'none'
          }
        }
      }}
      onNodeClick={handleNodeClick}
      onClusterClick={handleClusterClick}
      onEdgeClick={handleEdgeClick}
    />
  );
}
```

### Advanced Security Patterns
```typescript
import { SecurityAuditor } from './utils/security/SecurityAuditor';
import { VulnerabilityScanner } from './utils/security/VulnerabilityScanner';

// Initialize security components
const auditor = new SecurityAuditor({
  enableRealTimeAuditing: true,
  auditInterval: 300000, // 5 minutes
  retentionPeriod: '30d'
});

const scanner = new VulnerabilityScanner({
  scanDepth: 'thorough',
  includeDependencies: true
});

// Implement security checks
async function securityCheck() {
  // Perform security audit
  const auditResults = await auditor.performAudit({
    checkpoints: ['authentication', 'authorization', 'data-access'],
    includeMetrics: true
  });

  // Scan for vulnerabilities
  const scanResults = await scanner.scan({
    targets: ['belief-data', 'user-sessions', 'system-config'],
    severity: 'high'
  });

  // Handle findings
  if (auditResults.criticalFindings.length > 0 || 
      scanResults.highRiskVulnerabilities.length > 0) {
    await security.enforceStrictMode();
    notifySecurityTeam({
      audit: auditResults,
      vulnerabilities: scanResults,
      timestamp: Date.now()
    });
  }

  return {
    securityScore: calculateSecurityScore(auditResults, scanResults),
    recommendations: generateSecurityRecommendations(auditResults, scanResults),
    nextScheduledCheck: Date.now() + 3600000 // 1 hour
  };
}
```

These examples demonstrate the core functionality of the Belief Analysis System. For more detailed examples and advanced usage, refer to the API documentation. 