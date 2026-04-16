import fs from 'fs';
import path from 'path';
import { DomainNode, DomainRelationship } from '../src/types/domain';

interface TestScenario {
  name: string;
  description: string;
  domains: DomainNode[];
  relationships: DomainRelationship[];
}

function generateScenarios(): TestScenario[] {
  return [
    generateLayeredArchitectureScenario(),
    generateMicroservicesScenario(),
    generateHighCouplingScenario(),
    generateComplexDependencyScenario(),
    generateStressTestScenario()
  ];
}

function generateLayeredArchitectureScenario(): TestScenario {
  const layers = ['presentation', 'business', 'data', 'infrastructure'];
  const domains: DomainNode[] = layers.map((layer, index) => ({
    id: `layer${index}`,
    name: `${layer} Layer`,
    type: 'entity',
    attributes: {
      complexity: 0.6,
      stability: 0.8,
      importance: 0.7,
      maturity: 0.7
    },
    relationships: []
  }));

  const relationships: DomainRelationship[] = [];
  for (let i = 0; i < layers.length - 1; i++) {
    relationships.push({
      sourceId: `layer${i}`,
      targetId: `layer${i + 1}`,
      type: 'dependency',
      strength: 0.8
    });
  }

  domains.forEach(domain => {
    domain.relationships = relationships.filter(r => 
      r.sourceId === domain.id || r.targetId === domain.id
    );
  });

  return {
    name: 'layered-architecture',
    description: 'Classic layered architecture pattern',
    domains,
    relationships
  };
}

function generateMicroservicesScenario(): TestScenario {
  const services = ['users', 'orders', 'products', 'payments', 'notifications'];
  const domains: DomainNode[] = services.map((service, index) => ({
    id: `service${index}`,
    name: `${service} Service`,
    type: 'process',
    attributes: {
      complexity: 0.5,
      stability: 0.9,
      importance: 0.8,
      maturity: 0.7
    },
    relationships: []
  }));

  const relationships: DomainRelationship[] = services.map((_, index) => ({
    sourceId: `service${index}`,
    targetId: `service${(index + 1) % services.length}`,
    type: 'communication',
    strength: 0.4
  }));

  domains.forEach(domain => {
    domain.relationships = relationships.filter(r => 
      r.sourceId === domain.id || r.targetId === domain.id
    );
  });

  return {
    name: 'microservices',
    description: 'Microservices architecture with loose coupling',
    domains,
    relationships
  };
}

function generateHighCouplingScenario(): TestScenario {
  const domains: DomainNode[] = Array.from({ length: 5 }, (_, i) => ({
    id: `domain${i}`,
    name: `Coupled Domain ${i}`,
    type: 'entity',
    attributes: {
      complexity: 0.8,
      stability: 0.4,
      importance: 0.7,
      maturity: 0.5
    },
    relationships: []
  }));

  const relationships: DomainRelationship[] = [];
  domains.forEach((source, i) => {
    domains.forEach((target, j) => {
      if (i !== j) {
        relationships.push({
          sourceId: source.id,
          targetId: target.id,
          type: 'dependency',
          strength: 0.9
        });
      }
    });
  });

  domains.forEach(domain => {
    domain.relationships = relationships.filter(r => 
      r.sourceId === domain.id || r.targetId === domain.id
    );
  });

  return {
    name: 'high-coupling',
    description: 'Highly coupled domains for testing anti-patterns',
    domains,
    relationships
  };
}

function generateComplexDependencyScenario(): TestScenario {
  const domainTypes = ['entity', 'process', 'concept', 'rule', 'constraint'] as const;
  const domains: DomainNode[] = Array.from({ length: 10 }, (_, i) => ({
    id: `domain${i}`,
    name: `Complex Domain ${i}`,
    type: domainTypes[i % domainTypes.length],
    attributes: {
      complexity: 0.5 + Math.random() * 0.4,
      stability: 0.4 + Math.random() * 0.4,
      importance: 0.6 + Math.random() * 0.3,
      maturity: 0.5 + Math.random() * 0.4
    },
    relationships: []
  }));

  const relationships: DomainRelationship[] = [];
  const relationTypes = ['dependency', 'composition', 'aggregation', 'communication'] as const;

  // Create complex dependency patterns
  domains.forEach((source, i) => {
    // Create circular dependencies
    relationships.push({
      sourceId: source.id,
      targetId: domains[(i + 1) % domains.length].id,
      type: relationTypes[i % relationTypes.length],
      strength: 0.7 + Math.random() * 0.2
    });

    // Create cross-cutting concerns
    if (i < domains.length / 2) {
      relationships.push({
        sourceId: source.id,
        targetId: domains[domains.length - 1 - i].id,
        type: relationTypes[(i + 2) % relationTypes.length],
        strength: 0.6 + Math.random() * 0.3
      });
    }
  });

  // Update domain relationships
  domains.forEach(domain => {
    domain.relationships = relationships.filter(r => 
      r.sourceId === domain.id || r.targetId === domain.id
    );
  });

  return {
    name: 'complex-dependencies',
    description: 'Complex dependency patterns for testing analysis',
    domains,
    relationships
  };
}

function generateStressTestScenario(): TestScenario {
  const domainCount = 1000;
  const domains: DomainNode[] = Array.from({ length: domainCount }, (_, i) => ({
    id: `domain${i}`,
    name: `Stress Test Domain ${i}`,
    type: 'entity',
    attributes: {
      complexity: Math.random(),
      stability: Math.random(),
      importance: Math.random(),
      maturity: Math.random()
    },
    relationships: []
  }));

  const relationships: DomainRelationship[] = [];
  
  // Create a large number of relationships (about 5000)
  for (let i = 0; i < 5000; i++) {
    const sourceIndex = Math.floor(Math.random() * domainCount);
    let targetIndex;
    do {
      targetIndex = Math.floor(Math.random() * domainCount);
    } while (targetIndex === sourceIndex);

    relationships.push({
      sourceId: domains[sourceIndex].id,
      targetId: domains[targetIndex].id,
      type: 'dependency',
      strength: Math.random()
    });
  }

  // Update domain relationships
  domains.forEach(domain => {
    domain.relationships = relationships.filter(r => 
      r.sourceId === domain.id || r.targetId === domain.id
    );
  });

  return {
    name: 'stress-test',
    description: 'Large dataset for performance testing',
    domains,
    relationships
  };
}

// Generate and save scenarios
const scenarios = generateScenarios();
const testDataDir = path.join(__dirname, '../test-data/scenarios');
fs.mkdirSync(testDataDir, { recursive: true });

scenarios.forEach(scenario => {
  const scenarioDir = path.join(testDataDir, scenario.name);
  fs.mkdirSync(scenarioDir, { recursive: true });

  fs.writeFileSync(
    path.join(scenarioDir, 'domains.json'),
    JSON.stringify({ domains: scenario.domains }, null, 2)
  );

  fs.writeFileSync(
    path.join(scenarioDir, 'relationships.json'),
    JSON.stringify({ relationships: scenario.relationships }, null, 2)
  );

  fs.writeFileSync(
    path.join(scenarioDir, 'metadata.json'),
    JSON.stringify({
      name: scenario.name,
      description: scenario.description
    }, null, 2)
  );
});

console.log(`Generated ${scenarios.length} test scenarios`); 