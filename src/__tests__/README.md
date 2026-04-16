# Test File Organization

This directory contains all test files for the project. The test files are organized into the following directories:

## Directory Structure

- `analysis/` - Tests for analysis-related functionality
- `components/` - Tests for React components
- `core/` - Tests for core functionality
- `db/` - Tests for database operations
- `dramatica/` - Tests for dramatica-related functionality
- `fixtures/` - Test fixtures and mock data
- `hooks/` - Tests for React hooks
- `integration/` - Integration tests
- `performance/` - Performance tests
- `services/` - Tests for services
- `setup/` - Test setup files
- `store/` - Tests for Redux store
- `unit/` - Unit tests
- `utils/` - Test utilities and helpers

## Test Files

### Setup Files

- `setup/setup.ts` - Main test setup file
- `setup/setup.test.js` - Tests for setup functionality
- `setup/setup.test.tsx` - React-specific setup tests

### Utility Files

- `utils/test-utils.ts` - Common test utilities
- `utils/componentHelpers.test.tsx` - Tests for component helpers
- `utils/imports.test.ts` - Tests for import functionality

### Analysis Tests

- `analysis/narrativeAnalysis.test.ts`
- `analysis/relationshipAnalysis.test.ts`
- `analysis/impactAnalysis.test.ts`
- `analysis/relationshipDynamics.test.ts`
- `analysis/patternLibrary.test.ts`
- `analysis/domainAnalysis.test.ts`
- `analysis/characterContext.test.ts`
- `analysis/structuralAnalysis.test.ts`
- `analysis/contextAnalysis.test.ts`
- `analysis/contentSuggestion.test.ts`
- `analysis/cognitiveAnalysis.test.ts`
- `analysis/psychologicalImpact.test.ts`
- `analysis/resolutionMetrics.test.ts`
- `analysis/resolutionAnalysis.test.ts`
- `analysis/conflictDetection.test.ts`
- `analysis/characterDevelopment.test.ts`
- `analysis/characterFeedback.test.ts`
- `analysis/frameworkIntegration.test.ts`
- `analysis/dramaticaStructure.test.ts`

### Core Tests

- `core/beliefSystem.test.ts`
- `core/errors.test.ts`

## Test File Consolidation

The test files from `src/tests` and `src/test` directories have been consolidated into this directory structure. The consolidation process involved:

1. Moving test files to their appropriate directories based on functionality
2. Combining duplicate test utilities into a single file
3. Merging setup files to avoid redundancy
4. Organizing test fixtures and mock data
5. Ensuring consistent naming conventions

## Guidelines

When adding new tests:

1. Place test files in the appropriate directory based on functionality
2. Follow the existing naming conventions
3. Use the common test utilities from `utils/test-utils.ts`
4. Add any new mock data to the `fixtures` directory
5. Update this README when adding new test categories
