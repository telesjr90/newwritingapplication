import fs from 'fs';
import path from 'path';
import { DomainNode, DomainRelationship } from '../src/types/domain';

interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

class TestDataValidator {
  validateScenario(scenarioPath: string): ValidationResult {
    const result: ValidationResult = {
      isValid: true,
      errors: [],
      warnings: []
    };

    try {
      // Read scenario files
      const domainsFile = path.join(scenarioPath, 'domains.json');
      const relationshipsFile = path.join(scenarioPath, 'relationships.json');
      const metadataFile = path.join(scenarioPath, 'metadata.json');

      if (!fs.existsSync(domainsFile)) {
        result.errors.push(`Missing domains.json in ${scenarioPath}`);
      }
      if (!fs.existsSync(relationshipsFile)) {
        result.errors.push(`Missing relationships.json in ${scenarioPath}`);
      }
      if (!fs.existsSync(metadataFile)) {
        result.errors.push(`Missing metadata.json in ${scenarioPath}`);
      }

      if (result.errors.length > 0) {
        result.isValid = false;
        return result;
      }

      // Validate domain data
      const domains = JSON.parse(fs.readFileSync(domainsFile, 'utf-8')).domains;
      const domainValidation = this.validateDomains(domains);
      result.errors.push(...domainValidation.errors);
      result.warnings.push(...domainValidation.warnings);

      // Validate relationship data
      const relationships = JSON.parse(fs.readFileSync(relationshipsFile, 'utf-8')).relationships;
      const relationshipValidation = this.validateRelationships(relationships, domains);
      result.errors.push(...relationshipValidation.errors);
      result.warnings.push(...relationshipValidation.warnings);

      // Validate metadata
      const metadata = JSON.parse(fs.readFileSync(metadataFile, 'utf-8'));
      if (!metadata.name || !metadata.description) {
        result.errors.push('Invalid metadata: missing name or description');
      }

      result.isValid = result.errors.length === 0;
      return result;
    } catch (error) {
      result.isValid = false;
      result.errors.push(`Validation error: ${(error as Error).message}`);
      return result;
    }
  }

  private validateDomains(domains: DomainNode[]): ValidationResult {
    const result: ValidationResult = { isValid: true, errors: [], warnings: [] };
    const domainIds = new Set<string>();

    domains.forEach((domain, index) => {
      // Check required fields
      if (!domain.id || !domain.name || !domain.type) {
        result.errors.push(`Domain at index ${index} missing required fields`);
      }

      // Check for duplicate IDs
      if (domainIds.has(domain.id)) {
        result.errors.push(`Duplicate domain ID: ${domain.id}`);
      }
      domainIds.add(domain.id);

      // Validate attributes
      const attrs = domain.attributes;
      if (!attrs || typeof attrs.complexity !== 'number' || typeof attrs.stability !== 'number' ||
          typeof attrs.importance !== 'number' || typeof attrs.maturity !== 'number') {
        result.errors.push(`Invalid attributes for domain: ${domain.id}`);
      }

      // Check value ranges
      if (attrs) {
        ['complexity', 'stability', 'importance', 'maturity'].forEach(attr => {
          const value = attrs[attr as keyof typeof attrs];
          if (value < 0 || value > 1) {
            result.errors.push(`Invalid ${attr} value for domain ${domain.id}: must be between 0 and 1`);
          }
        });
      }
    });

    result.isValid = result.errors.length === 0;
    return result;
  }

  private validateRelationships(relationships: DomainRelationship[], domains: DomainNode[]): ValidationResult {
    const result: ValidationResult = { isValid: true, errors: [], warnings: [] };
    const domainIds = new Set(domains.map(d => d.id));

    relationships.forEach((rel, index) => {
      // Check required fields
      if (!rel.sourceId || !rel.targetId || !rel.type || typeof rel.strength !== 'number') {
        result.errors.push(`Relationship at index ${index} missing required fields`);
      }

      // Validate domain references
      if (!domainIds.has(rel.sourceId)) {
        result.errors.push(`Invalid source domain ID in relationship: ${rel.sourceId}`);
      }
      if (!domainIds.has(rel.targetId)) {
        result.errors.push(`Invalid target domain ID in relationship: ${rel.targetId}`);
      }

      // Check for self-references
      if (rel.sourceId === rel.targetId) {
        result.warnings.push(`Self-referential relationship found for domain: ${rel.sourceId}`);
      }

      // Validate strength
      if (rel.strength < 0 || rel.strength > 1) {
        result.errors.push(`Invalid strength value in relationship: ${rel.strength}`);
      }
    });

    result.isValid = result.errors.length === 0;
    return result;
  }
}

// Run validation on all scenarios
const validator = new TestDataValidator();
const testDataDir = path.join(__dirname, '../test-data/scenarios');
const scenarios = fs.readdirSync(testDataDir);

scenarios.forEach(scenario => {
  const scenarioPath = path.join(testDataDir, scenario);
  if (fs.statSync(scenarioPath).isDirectory()) {
    console.log(`\nValidating scenario: ${scenario}`);
    const result = validator.validateScenario(scenarioPath);
    
    if (!result.isValid) {
      console.error('❌ Validation failed:');
      result.errors.forEach(error => console.error(`  - ${error}`));
    } else {
      console.log('✅ Validation passed');
    }
    
    if (result.warnings.length > 0) {
      console.warn('⚠️ Warnings:');
      result.warnings.forEach(warning => console.warn(`  - ${warning}`));
    }
  }
}); 