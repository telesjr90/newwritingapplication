I'll help you find and analyze the components related to writing analysis. Let me search through the codebase.

Ran tool


Based on the search results, I can provide a comprehensive overview of the writing analysis components. Here are the main components and their responsibilities:

1. **Core Analysis Components**:

- `ThemeAnalyzer` (src/analysis/themeAnalyzer.ts):
  - Identifies and analyzes themes in text
  - Tracks theme progression and patterns
  - Evaluates theme strength and relationships
  - Handles theme development analysis

- `NarrativeAnalyzer` (src/services/NarrativeAnalyzer.ts):
  - Performs high-level narrative analysis
  - Coordinates between different analysis components
  - Handles theme extraction and consistency checking
  - Manages character journeys and throughlines

2. **Analysis Workers and Services**:

- `AnalysisWorker` (src/workers/AnalysisWorker.ts):
  - Handles theme analysis tasks
  - Analyzes relationships between elements
  - Processes character analysis tasks

- `ThemeAnalysisService` (src/services/themeAnalysisService.ts):
  - Provides theme definitions and keywords
  - Processes text against theme patterns
  - Calculates theme strength and relevance

3. **Specialized Analyzers**:

- `CharacterDevelopmentAnalyzer` (src/utils/characterDevelopmentAnalyzer.ts):
  - Analyzes character arcs and development
  - Tracks emotional states and journeys
  - Detects character conflicts

- `ThroughlineAnalyzer` (src/analysis/dramatica/ThroughlineAnalyzer.ts):
  - Analyzes overall story structure
  - Examines character relationships
  - Evaluates dramatic elements

4. **UI Components**:

- `ThemeAnalysis` (src/components/analysis/ThemeAnalysis.tsx):
  - Provides UI for theme analysis
  - Displays theme confidence scores
  - Shows theme occurrences and context

5. **Data Types and Interfaces** (src/types/):

- `Theme` interface defines theme structure with:
  - Name, strength, and confidence
  - Occurrences and references
  - Development tracking
  - Related themes

- `ThemeAnalysis` interface includes:
  - Theme collections and counts
  - Theme connections and development
  - Theme categories and patterns

The analysis process typically flows through these components in this order:
1. Text input → AnalysisWorker
2. Worker distributes to specialized analyzers
3. Results aggregated in NarrativeAnalyzer
4. UI components display results

Each component focuses on specific aspects of the writing analysis, creating a comprehensive system for analyzing themes, characters, and narrative elements in text.
