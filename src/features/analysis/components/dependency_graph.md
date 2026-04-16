I'll help analyze the dependencies for both AnalysisController and BeliefGraph components.

````markdown
# Dependency Graph Analysis

## AnalysisController Dependencies

### Direct Imports

- react
- useCallback, useState (from react)
- useAnalysisWebSocket (from hooks)
- Character, Relationship (from types/analysis)
- CharacterNetwork (from visualization)
- CharacterTimeline (from visualization)
- CharacterMetrics (from visualization)
- logger (from logging/config)

### Component Dependencies

```mermaid
graph TD
    AC[AnalysisController]
    WS[useAnalysisWebSocket]
    CN[CharacterNetwork]
    CT[CharacterTimeline]
    CM[CharacterMetrics]
    T[Types]
    L[Logger]

    AC --> WS
    AC --> CN
    AC --> CT
    AC --> CM
    AC --> T
    AC --> L

    subgraph Types
        T1[Character]
        T2[Relationship]
    end
    T --> T1
    T --> T2
```
````

## BeliefGraph Dependencies

### Direct Imports

- react
- d3
- BeliefNode, BeliefRelation (from types/belief)
- styles (from BeliefGraph.module.scss)

### Component Dependencies

```mermaid
graph TD
    BG[BeliefGraph]
    D3[d3]
    T[Types]
    S[Styles]

    BG --> D3
    BG --> T
    BG --> S

    subgraph Types
        T1[BeliefNode]
        T2[BeliefRelation]
    end
    T --> T1
    T --> T2
```

## Issues to Address in AnalysisController

1. Missing Module Dependencies:

   - @/features/analysis/components/hooks/useAnalysisWebSocket
   - @/features/analysis/components/logging/config

2. Type Errors:
   - Missing Relationship export from types/analysis
   - CharacterNetwork props mismatch
   - Missing metrics property on Character type
   - selectedCharacterId null handling

# Migration Checklist

## Phase 1: Non-Breaking Changes

- [ ] 1. Style Updates

  - [ ] Consolidate duplicate CSS in ForceDirectedGraph.css and StoryStructureMap.css
  - [ ] Move shared styles to common theme variables
  - [ ] Update ThemeAnalysisVisualization.module.scss to use shared mixins
  - [ ] Add responsive breakpoints

- [ ] 2. Performance Optimizations

  - [ ] Add memoization to AnalysisController component
  - [ ] Implement lazy loading for visualization components
  - [ ] Add virtualization for large data sets
  - [ ] Optimize d3 rendering cycles

- [ ] 3. Documentation & Logging

  - [ ] Add JSDoc comments to component props
  - [ ] Update analysis_report.md with latest changes
  - [ ] Enhance logging in RealTimeAnalysis.tsx
  - [ ] Document component dependencies in dependency_graph.md

- [ ] 4. Code Quality
  - [ ] Add unit tests for utility functions
  - [ ] Implement error boundaries
  - [ ] Add input validation
  - [ ] Update TypeScript types to be more specific

## Phase 2: Minor Breaking Changes

- [ ] 5. Component Refactoring

  - [ ] Split AnalysisController into smaller components
  - [ ] Move WebSocket logic to custom hook
  - [ ] Create shared visualization components
  - [ ] Extract common analysis logic

- [ ] 6. State Management

  - [ ] Implement context for analysis state
  - [ ] Add proper loading states
  - [ ] Create centralized error handling
  - [ ] Add retry mechanisms

- [ ] 7. API Updates
  - [ ] Standardize event handlers
  - [ ] Update prop names for consistency
  - [ ] Add proper TypeScript interfaces
  - [ ] Implement proper error types

## Phase 3: Major Breaking Changes

- [ ] 8. Architecture Changes

  - [ ] Migrate to new visualization library
  - [ ] Update WebSocket protocol
  - [ ] Implement new analysis pipeline
  - [ ] Change data structure format

- [ ] 9. Component API Overhaul
  - [ ] Update component interfaces
  - [ ] Change prop structure
  - [ ] Implement new event system
  - [ ] Add new required props

## Testing & Validation

- [ ] 10. For Each Phase
  - [ ] Run automated tests
  - [ ] Perform visual regression testing
  - [ ] Check performance metrics
  - [ ] Validate accessibility
  - [ ] Test cross-browser compatibility

## Deployment Strategy

- [ ] 11. Rollout Plan
  - [ ] Deploy Phase 1 changes
  - [ ] Monitor for issues
  - [ ] Communicate Phase 2 breaking changes
  - [ ] Schedule Phase 3 migration
  - [ ] Prepare rollback procedures

## Documentation

- [ ] 12. Update Documentation
  - [ ] Migration guides
  - [ ] API changes
  - [ ] New features
  - [ ] Breaking changes
  - [ ] Update examples

## Notes

- Use refactor-automation.ps1 script to automate repetitive changes
- Keep dependency_graph.md updated with each phase
- Document all breaking changes in analysis_report.md
- Test RealTimeAnalysis.tsx thoroughly after each phase
- Maintain backward compatibility where possible during Phases 1 & 2
