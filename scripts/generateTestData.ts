import fs from 'fs';
import path from 'path';

interface DomainNode {
  id: string;
  name: string;
  type: 'entity' | 'process' | 'concept' | 'rule' | 'constraint';
  attributes: {
    complexity: number;
    stability: number;
    importance: number;
    maturity: number;
  };
}

interface DomainRelationship {
  sourceId: string;
  targetId: string;
  type: 'dependency' | 'composition' | 'aggregation' | 'communication';
  strength: number;
}

function generateLargeDomainSet(count: number): { domains: DomainNode[] } {
  const domains: DomainNode[] = [];
  const types = ['entity', 'process', 'concept', 'rule', 'constraint'] as const;

  for (let i = 0; i < count; i++) {
    domains.push({
      id: `domain${i + 1}`,
      name: `Domain ${i + 1}`,
      type: types[i % types.length],
      attributes: {
        complexity: Math.random() * 0.5 + 0.3, // 0.3 to 0.8
        stability: Math.random() * 0.4 + 0.5,  // 0.5 to 0.9
        importance: Math.random() * 0.5 + 0.4, // 0.4 to 0.9
        maturity: Math.random() * 0.6 + 0.3    // 0.3 to 0.9
      }
    });
  }

  return { domains };
}

function generateRelationships(domains: DomainNode[]): { relationships: DomainRelationship[] } {
  const relationships: DomainRelationship[] = [];
  const types = ['dependency', 'composition', 'aggregation', 'communication'] as const;

  domains.forEach((source, i) => {
    // Create 2-3 relationships per domain
    const relationCount = Math.floor(Math.random() * 2) + 2;
    for (let j = 0; j < relationCount; j++) {
      const targetIndex = (i + j + 1) % domains.length;
      relationships.push({
        sourceId: source.id,
        targetId: domains[targetIndex].id,
        type: types[Math.floor(Math.random() * types.length)],
        strength: Math.random() * 0.5 + 0.4 // 0.4 to 0.9
      });
    }
  });

  return { relationships };
}

// Generate test data
const domainCount = 100;
const domains = generateLargeDomainSet(domainCount);
const relationships = generateRelationships(domains.domains);

// Write to files
const testDataDir = path.join(__dirname, '../test-data');
fs.mkdirSync(testDataDir, { recursive: true });

fs.writeFileSync(
  path.join(testDataDir, 'large-domains.json'),
  JSON.stringify(domains, null, 2)
);

fs.writeFileSync(
  path.join(testDataDir, 'large-relationships.json'),
  JSON.stringify(relationships, null, 2)
);

console.log(`Generated test data with ${domainCount} domains and ${relationships.relationships.length} relationships`); 