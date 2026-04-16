# Component Audit Template

## Component Information
- Name:
- Location:
- Type: [Base UI | Shared Feature | Feature-specific]
- Purpose:

## Usage
- Import Locations:
- Dependencies:
- Similar/Duplicate Components:

## Technical Details
- Props Interface:
- State Management:
- External Dependencies:
- Styling Approach:
I'll create a detailed migration plan broken down into manageable tasks that can be implemented with Claude 3.5 Sonnet. Each task will be scoped to be achievable within a single conversation turn.

# Component Migration Plan

## Phase 1: Core UI Consolidation (2-3 days)

### 1.1 Setup Design System Structure
```
src/
└── design-system/
    ├── atoms/          # Basic components
    ├── molecules/      # Composite components
    ├── organisms/      # Complex components
    ├── tokens/         # Design tokens
    └── utils/          # Shared utilities
```

Tasks:
1. Create directory structure (1 task)
2. Setup design tokens for colors, typography, spacing (1 task)
3. Create component template with TypeScript types (1 task)
4. Setup documentation template (1 task)

### 1.2 Migrate Basic UI Components (Atoms)
Each component migration is a single task:

1. Button Components
   - Move and merge: `src/components/common/Button.tsx`, `src/components/ui/common/Button.tsx`
   - Create unified `design-system/atoms/Button/`
   - Add documentation and tests

2. Input Components
   - Move and merge: `src/components/common/Input.tsx`, `src/components/ui/common/Input.tsx`
   - Create unified `design-system/atoms/Input/`
   - Add documentation and tests

3. TextField Components
   - Move and merge: `src/components/common/TextField.tsx`, `src/components/design-system/TextField.tsx`
   - Create unified `design-system/atoms/TextField/`
   - Add documentation and tests

4. Progress Components
   - Move and merge: `src/components/common/Progress.tsx`, `src/components/ui/Progress.tsx`
   - Create unified `design-system/atoms/Progress/`
   - Add documentation and tests

5. Icon Components
   - Move and merge: `src/components/common/MaterialIcon.tsx`, `src/components/ui/MaterialIcon.tsx`
   - Create unified `design-system/atoms/Icon/`
   - Add documentation and tests

### 1.3 Migrate Composite Components (Molecules)
Each component migration is a single task:

1. Card Components
   - Move and merge: `src/components/common/Card.tsx`, `src/components/design-system/Card.tsx`
   - Create unified `design-system/molecules/Card/`
   - Add documentation and tests

2. Dialog Components
   - Move and merge: `src/components/common/Dialog.tsx`, `src/components/design-system/Dialog.tsx`
   - Create unified `design-system/molecules/Dialog/`
   - Add documentation and tests

3. Form Components
   - Move and merge: `src/components/common/Form.tsx`, `src/components/design-system/Form.tsx`
   - Create unified `design-system/molecules/Form/`
   - Add documentation and tests

4. Tooltip Components
   - Move and merge: `src/components/common/Tooltip.tsx`, `src/components/design-system/Tooltip.tsx`
   - Create unified `design-system/molecules/Tooltip/`
   - Add documentation and tests

## Phase 2: Feature Component Organization (2-3 days)

### 2.1 Analysis Components Consolidation

1. Setup Analysis Feature Structure
```
src/features/analysis/
├── components/
│   ├── core/           # Core analysis components
│   ├── visualization/  # Visualization components
│   └── metrics/        # Metrics components
├── hooks/
├── utils/
└── types/
```

2. Migrate Core Analysis Components (each is one task):
   - Move and merge CharacterAnalysis components
   - Move and merge ThemeAnalysis components
   - Move and merge NarrativeAnalysis components
   - Move and merge BeliefAnalysis components

3. Migrate Visualization Components (each is one task):
   - Move and merge CharacterNetwork components
   - Move and merge ThemeDistribution components
   - Move and merge DomainMap components
   - Move and merge Timeline components

4. Migrate Metrics Components (each is one task):
   - Move and merge MetricsDisplay components
   - Move and merge CognitiveMetrics components
   - Move and merge PerformanceMetrics components
   - Move and merge TrendMetrics components

### 2.2 Editor Components Consolidation

1. Setup Editor Feature Structure
```
src/features/editor/
├── components/
│   ├── core/          # Core editor components
│   ├── toolbar/       # Toolbar components
│   └── panels/        # Panel components
├── hooks/
└── utils/
```

2. Migrate Editor Components (each is one task):
   - Move and merge Editor components
   - Move and merge EditorToolbar components
   - Move and merge EditorStatusBar components
   - Move and merge EditorPanel components

## Phase 3: Testing & Documentation (1-2 days)

### 3.1 Test Utilities Consolidation

1. Setup Test Structure
```
src/test/
├── utils/             # Shared test utilities
├── fixtures/          # Test data
└── helpers/           # Test helper functions
```

2. Consolidate Test Utilities (each is one task):
   - Move and merge test-utils files
   - Move and merge test fixtures
   - Move and merge test helpers
   - Create unified test documentation

### 3.2 Documentation

1. Component Documentation (each is one task):
   - Create documentation for atoms
   - Create documentation for molecules
   - Create documentation for analysis components
   - Create documentation for editor components

2. Usage Guidelines (each is one task):
   - Create component usage guidelines
   - Create testing guidelines
   - Create contribution guidelines
   - Create migration guidelines

Each task above is scoped to be implementable by Claude 3.5 Sonnet in a single conversation turn. The tasks involve:
1. Reading the relevant files
2. Creating or modifying components
3. Adding necessary types and documentation
4. Updating imports and dependencies
5. Adding or updating tests

Would you like me to start implementing any specific task from this plan?

## Migration Category
- Target Directory: [design-system | shared | features]
- Migration Priority: [High | Medium | Low]
- Migration Complexity: [Simple | Medium | Complex]

# Component Audit - Base UI Components

## Button Component
- Location: src/components/common/Button.tsx
- Type: Base UI
- Purpose: Primary button component with variants
- Migration Category: design-system
- Priority: High
- Similar Components: IconButton.tsx

## Input Component
- Location: src/components/common/Input.tsx
- Type: Base UI
- Purpose: Base input field component
- Migration Category: design-system
- Priority: High
- Similar Components: TextField.tsx

## Select Component
- Location: src/components/common/Select.tsx
- Type: Base UI
- Purpose: Dropdown selection component
- Migration Category: design-system
- Priority: High
- Similar Components: None found yet

## Progress Components
- Multiple implementations found:
  1. src/components/common/ProgressBar.tsx
  2. src/components/common/Progress.tsx
  3. src/components/common/ProgressIndicators.tsx
- Type: Base UI
- Purpose: Various progress visualization components
- Migration Category: design-system
- Priority: High (Consolidation needed)

## Loading Components
Multiple implementations found:
1. LoadingIndicator.tsx
2. LoadingSpinner.tsx
3. LoadingOverlay.tsx
4. LoadingState.tsx
- Type: Base UI
- Purpose: Loading state visualizations
- Migration Category: shared
- Priority: High (Consolidation needed)

## Dialog/Modal Components
- Location: src/components/common/Dialog.tsx
- Type: Base UI
- Purpose: Modal dialog component
- Migration Category: design-system
- Priority: High
- Similar Components: Need to check modals directory

## Card Component
- Location: src/components/common/Card.tsx
- Type: Base UI
- Purpose: Container component with consistent styling
- Migration Category: design-system
- Priority: Medium

## Tooltip Component
- Location: src/components/common/Tooltip.tsx
- Type: Base UI
- Purpose: Hover tooltip component
- Migration Category: design-system
- Priority: Medium

# Component Consolidation Plan

## Immediate Actions Needed

1. Progress Components Consolidation
   - Current: Multiple implementations across common/ and design-system/
   - Target: Consolidate into design-system/Progress.tsx
   - Components to merge:
     * common/ProgressBar.tsx
     * common/Progress.tsx
     * common/ProgressIndicators.tsx
     * design-system/Progress.tsx

2. Modal/Dialog Components Consolidation
   - Current: Implementations in both common/ and design-system/
   - Target: Consolidate into design-system/Modal.tsx and Dialog.tsx
   - Components to merge:
     * common/Dialog.tsx
     * design-system/Modal.tsx
     * design-system/Dialog.tsx

3. Loading State Components Consolidation
   - Current: Multiple implementations in common/
   - Target: Create new design-system/Loading.tsx
   - Components to merge:
     * common/LoadingIndicator.tsx
     * common/LoadingSpinner.tsx
     * common/LoadingOverlay.tsx
     * common/LoadingState.tsx

## Component Categories

### Design System (Base UI)
Currently in design-system/:
- Button.tsx
- Card.tsx
- Dialog.tsx
- TextField.tsx
- Progress.tsx
- Chip.tsx
- Badge.tsx
- Skeleton.tsx
- Menu.tsx
- Table.tsx
- Tabs.tsx
- Tooltip.tsx
- Snackbar.tsx
- Drawer.tsx

### Shared Components (Feature-Reusable)
To be moved/consolidated:
- DataExport.tsx
- FileUpload.tsx
- VirtualizedList.tsx
- LazyImage.tsx
- ErrorBoundary.tsx
- Resizable.tsx

### Feature-Specific Components
To be evaluated:
- AnalysisGrid.tsx
- OpportunitiesTracker.tsx
- RecommendationCard.tsx
- NextSteps.tsx

# Updated Component Audit

✓ /src/components/common
✓ /src/components/design-system
✓ /src/components/progress

## Progress Components Analysis
Location: /src/components/progress/
Key Components:
1. Base Progress Components:
   - CircularProgress.tsx
   - LinearProgress.tsx
   - StepsProgress.tsx
   - CountdownProgress.tsx

2. Feature-Specific Progress Components:
   - MilestoneTracker.tsx
   - QualityScoring.tsx
   - ResourceMonitor.tsx
   - PredictiveAnalytics.tsx
   - WritingMetrics.tsx
   - ProgressTracking.tsx

## Component Dependencies Map
Based on import analysis:

1. Core Layout Dependencies:
   - AppLayout
   - LeftPanel
   - RightPanel
   - MainLayout

2. Analysis Components:
   - BeliefSystemAnalysisView
   - CognitiveAnalysisView
   - CharacterAnalysis
   - TextAnalysis
   - ThemeAnalysis
   - StoryAnalysis

3. Visualization Components:
   - CharacterNetwork
   - BiasGauge
   - DomainMap
   - DomainRelationships
   - Network3D
   - Timeline
   - CharacterArcDisplay

4. Monitoring Components:
   - AlertBadge
   - EventList
   - MetricsPanel
   - MonitoringDashboard
   - LogViewer
   - LogTrendChart

Let's continue with examining the panels directory next:

# Component Audit (Continued)

✓ /src/components/common
✓ /src/components/design-system
✓ /src/components/progress
✓ /src/components/panels

## Panels Components Analysis
Location: /src/components/panels/
Key Components:
1. Analysis Panels:
   - AnalysisPanel.tsx
   - CharacterPanel.tsx
   - ThroughlinePanel.tsx
   - CharacterDetails.tsx

## Migration Recommendations

1. Progress Components Consolidation:
   - Move all base progress components to design-system/Progress.tsx
   - Keep feature-specific progress components in their respective feature directories

2. Panel Components Organization:
   - Move shared panel functionality to shared/panels/
   - Keep feature-specific panels in their feature directories

3. Component Categorization:
   Design System (Base UI):
   - Progress indicators
   - Buttons
   - Forms
   - Cards
   - Dialogs
   - Navigation

   Shared Components:
   - Panels
   - Error boundaries
   - Loading states
   - File upload

   Feature Components:
   - Analysis views
   - Character management
   - Visualization tools
   - Monitoring dashboards

# Component Analysis Summary

## Key Findings
1. Total Components: 700
2. Components with Duplicates: 98
3. Most Duplicated Component Types:
   - UI Components (Button, Card, Dialog, etc.)
   - Analysis Components (CharacterAnalysis, ThemeAnalysis, etc.)
   - Layout Components (Layout, Sidebar, etc.)
   - Visualization Components (CharacterNetwork, ThemeDistribution, etc.)

## Critical Areas for Consolidation

1. Design System Components
   - Multiple implementations of basic UI components
   - Priority consolidation needed for:
     * Button (4 versions)
     * Card (3 versions)
     * Progress (3 versions)
     * Dialog (2 versions)
     * Form (2 versions)

2. Analysis Components
   - Scattered across multiple directories
   - Duplicated functionality in:
     * CharacterAnalysis (4 versions)
     * CharacterNetwork (7 versions)
     * ThemeAnalysis (4 versions)
     * AnalysisDashboard (4 versions)

3. Common Components
   - Duplicated error handling:
     * ErrorBoundary (4 versions)
     * ErrorDisplay (2 versions)
   - Duplicated utility components:
     * MaterialIcon (2 versions)
     * IconButton (2 versions)

## Recommended Actions

1. Immediate Consolidation
   - Move all base UI components to `/components/design-system`
   - Consolidate error handling into `/components/error`
   - Merge duplicate analysis components into `/features/analysis`

2. Directory Structure
   ```
   /src
   ├── components
   │   ├── design-system/    # Base UI components
   │   ├── shared/          # Shared feature components
   │   └── error/           # Error handling
   ├── features
   │   ├── analysis/       # Analysis feature components
   │   ├── editor/         # Editor feature components
   │   └── visualization/  # Visualization components
   └── contexts/           # Application contexts
   ```

3. Migration Strategy
   a. Phase 1: Design System
      - Consolidate Button, Card, Progress components
      - Create consistent API for base components
      - Update all imports to use new components

   b. Phase 2: Analysis Components
      - Merge CharacterNetwork implementations
      - Consolidate analysis dashboards
      - Standardize analysis component interfaces

   c. Phase 3: Error Handling
      - Create unified error boundary system
      - Implement consistent error display
      - Update error handling throughout app

4. Testing Strategy
   - Consolidate test utilities
   - Ensure full coverage of consolidated components
   - Add integration tests for feature components

## Next Steps

1. Create detailed migration plan for each component group
2. Set up new directory structure
3. Start with highest-impact consolidations:
   - Button component (4 versions)
   - CharacterNetwork (7 versions)
   - ErrorBoundary (4 versions)
4. Update documentation and component usage guides


