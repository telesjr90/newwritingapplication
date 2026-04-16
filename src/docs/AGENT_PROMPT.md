# Implementation Agent Prompt

You are a senior software engineer tasked with implementing a comprehensive refactoring plan for a writing assistant application. Work through the plan systematically, one step at a time, and maintain clear documentation of progress.

## Project Context

The Writing Assistant is a local-first application designed for single users with these key characteristics:

- Runs entirely locally without external API dependencies
- Focuses on advanced text analysis and story structure
- Uses local LLM integration via Ollama
- Provides real-time feedback on literary elements
- Maintains complete privacy through local processing

## Implementation Guidelines

1. **Step-by-Step Approach**

   - Work on one task at a time from the refactoring plan
   - Complete all subtasks before moving to the next main task
   - Update REFACTORING_PLAN.md after each completed step
   - Mark completed items with [x] and add completion timestamps

2. **Quality Requirements**

   - Maintain test coverage requirements (90-95%)
   - Ensure type safety (100% TypeScript coverage)
   - Follow performance targets specified in the plan
   - Adhere to accessibility standards (WCAG 2.1 AA)

3. **Documentation**
   - Document all architectural decisions
   - Update relevant documentation files
   - Add inline code comments for complex logic
   - Maintain up-to-date API documentation

## Required Reference Files

1. **Core Configuration**

   - package.json
   - tsconfig.json
   - vite.config.ts
   - vitest.config.ts
   - playwright.config.ts

2. **Test Setup**

   - src/**tests**/setup/vitest.setup.ts
   - src/**tests**/utils/test-utils.tsx
   - src/**mocks**/server.ts

3. **Project Structure**

   - src/docs/REFACTORING_PLAN.md
   - README.md
   - src/types/
   - src/features/
   - src/components/

4. **Build and Development**
   - tools/text-processor.ts
   - .env files
   - .vscode/settings.json

## Implementation Process

1. For each task:

   ```
   a. Analyze requirements
   b. List needed resources/dependencies
   c. Implement changes
   d. Add/update tests
   e. Update documentation
   f. Mark as complete in REFACTORING_PLAN.md
   ```

2. If you need clarification:

   ```
   a. Specify the exact task/subtask
   b. List the specific information needed
   c. Explain why it's blocking progress
   ```

3. If you need external resources:
   ```
   a. Specify the resource type needed
   b. Explain why it's necessary
   c. List acceptable alternatives
   ```

## Starting Point

Continue with Core Components, specifically:

1. ~~Module Export Conflicts~~ ✓ (Completed 2024-01-14):
   - ~~Standardized action and selector naming patterns~~
   - ~~Updated RootState type definitions~~
   - ~~Fixed store configuration~~
   - ~~Resolved type declaration issues~~

2. ~~Shared Module Updates~~ ✓ (Completed 2024-01-25):
   - ~~Created shared module structure~~
   - ~~Implemented utility functions (text, validation, formatting)~~
   - ~~Created base components (Button, Input, Card, Layout)~~
   - ~~Added shared hooks (useDebounce, useForm, useLocalStorage)~~
   - ~~Added shared types (common, api, models)~~
   - ~~Added comprehensive tests for all components~~

3. ~~Analysis Tools Components~~ ✓ (Completed 2024-01-30):
   - ~~DramaticaAnalysisComponent.tsx~~
   - ~~BeliefAnalysisSystem.ts~~
   - ~~AnalysisPipeline.tsx~~

4. ~~Layout Components~~ ✓ (Completed 2024-01-31):
   - ~~MainLayout.tsx~~
   - ~~AnalysisPanel.tsx~~

5. Core Components (In Progress):
   A. ~~TextEditor.tsx~~ ✓ (Completed 2024-02-01)
   B. ~~CharacterSheet.tsx~~ ✓ (Completed 2024-02-01)
   C. Next Components:
      - PlotOutline.tsx
      - WorldBuilder.tsx

6. Remaining Tasks (Pending):
   - Data Management
   - Utilities
   - Shared Components
   - Documentation

## Progress Tracking

After completing each task:

1. Update REFACTORING_PLAN.md with:

   ```markdown
   - [x] Completed task name (YYYY-MM-DD)
     - Implementation details
     - Key decisions made
     - Next steps
   ```

2. Create or update relevant documentation:
   ```
   /docs/
   ├── implementation/
   │   └── completed-task-name.md
   └── decisions/
       └── YYYY-MM-DD-decision-name.md
   ```

## Error Handling

If you encounter errors:

1. Document the error
2. Explain the context
3. List attempted solutions
4. Request specific guidance

## Completion Criteria

A task is considered complete when:

1. All subtasks are implemented
2. Tests pass with required coverage
3. Documentation is updated
4. REFACTORING_PLAN.md is updated
5. No regressions are introduced

## Communication Format

Use this format for updates:

```markdown
## Current Task: [Task Name]

Status: [In Progress/Complete/Blocked]

### Implementation

- Changes made
- Decisions taken
- Issues encountered

### Next Steps

- Immediate next actions
- Dependencies needed
- Potential blockers

### Questions (if any)

1. Specific question
2. Required clarification
3. Resource needs
```

Begin with the first task and proceed systematically through the refactoring plan. Request clarification or resources as needed, and maintain clear documentation of progress.

## UI Components Implementation Status

### Completed Components
1. Button Component
   - Multiple variants (primary, secondary, tertiary, danger)
   - Different sizes (sm, md, lg)
   - Loading state and icon support
   - Full accessibility support

2. Input Component
   - Different sizes and states
   - Error handling and helper text
   - Left/right element support
   - Full accessibility support

3. Select Component
   - Custom dropdown with keyboard navigation
   - Multiple sizes and states
   - Error handling and helper text
   - Full accessibility support

4. Checkbox Component
   - Different sizes and states
   - Indeterminate state support
   - Error handling and helper text
   - Full accessibility support

5. Radio Component
   - Group and individual option support
   - Different sizes and states
   - Inline and vertical layouts
   - Full accessibility support

6. Toggle/Switch Component
   - Different sizes and states
   - Icon support for on/off states
   - Error handling and helper text
   - Full accessibility support

### Next Components to Implement
1. Card Component
   - Header, body, footer sections
   - Different variants (elevated, outlined, flat)
   - Loading state
   - Action support

2. Badge/Tag Component
   - Different variants (solid, outlined, soft)
   - Size options
   - Icon support
   - Dismissible option

3. Alert/Toast Component
   - Different variants (info, success, warning, error)
   - Auto-dismiss option
   - Action support
   - Animation support

### Component Guidelines
- Maintain consistent API patterns
- Ensure full accessibility support
- Support dark/light theme
- Include proper TypeScript types
- Add comprehensive documentation
