```markdown
# Writing Assistant Application

A powerful, local-first writing assistant application designed for single users, featuring advanced text analysis capabilities, character network visualization, and theme detection. The app provides real-time feedback on literary elements and story structure while maintaining complete privacy through local processing.

## Implemented Features

### Dashboard UI

#### Overview Cards

- Clean, modern stats cards with circular icon backgrounds
- Proper spacing and typography hierarchy
- Responsive text containment with ellipsis overflow
- Dark theme compatible with proper contrast
- Animated transitions and hover effects

#### Filter System

- Enhanced dark theme compatibility
- Proper contrast for all filter elements
- Intuitive dropdown menus with hover states
- Date range picker with theme consistency
- Tag system with chip visualization

### Project Management

- ✅ Comprehensive project listing and management
- ✅ Advanced filtering and sorting capabilities
- ✅ Bulk operations (delete, archive, duplicate, export)
- ✅ Project statistics and metrics tracking
- ✅ Project templates support

### Progress Tracking

- ✅ Phase and milestone tracking
- ✅ Task completion heatmap
- ✅ Progress visualization
- ✅ Trend analysis
- ✅ Effort tracking
- ✅ Velocity metrics

### Analysis Features

- ✅ Theme detection and tracking
- ✅ Character analysis and relationship mapping
- ✅ Literary device detection
- ✅ Text statistics
- ✅ Emotional tone analysis
- ✅ Readability metrics

### Activity Tracking

- ✅ Detailed activity logging
- ✅ Activity filtering
- ✅ Timeline visualization
- ✅ User collaboration tracking
- ✅ Milestone progress tracking

## Application Structure

The application features a three-panel layout:

- **Left Sidebar**: Navigation menu and project selection
- **Main Panel**: Content area for active features
- **Right Sidebar**: Context-sensitive tools and analysis

### Navigation Structure

- **Default Pages**: Dashboard (Homepage), Search, Settings, Help
- **Project-Specific Pages**: Editor, Analysis, Timeline, Characters, Locations, Plot Outline, Search, Export

## Feature Categories

### Overview (System & Technical)

- Local-first processing and offline functionality
- Performance optimization features
- Project management and metrics
- Pipeline analysis system
- Collaborative writing features
- Writing goals and progress tracking

### Story (Plot & Structure)

- Plot structure and narrative analysis
- Advanced story structure mapping
- World building system
- Timeline visualization and management
- Narrative framework tools

### Connections (Characters & Relationships)

- Character detection and analysis
- Character development tools
- Belief system analysis
- Domain analysis system
- Theme analysis and tracking

### Style (Writing & Expression)

- Basic text and stylometric analysis
- Sentiment analysis
- Creative assistance features
- AI Muse assistant
- Dramatica analysis integration

### Plot & Story Structure

The plot feature is organized into a comprehensive structure for managing and analyzing plot elements:

#### Components

- **Plot Analysis**

  - Plot structure analysis
  - Pacing and tension metrics
  - Coherence evaluation
  - Thematic strength analysis

- **Plot Visualization**

  - Story structure mapping
  - Plot progression tracking
  - Timeline visualization
  - Interactive plot points

- **Plot Management**
  - Plot outline editor
  - Plot points panel
  - Scene management
  - Act organization

#### Directory Structure
```

src/features/plot/
├── components/
│ ├── Analysis/ # Plot analysis components
│ │ ├── PlotAnalysis.tsx
│ │ └── PlotAnalysis.module.scss
│ ├── Visualization/ # Plot visualization tools
│ │ ├── StoryStructureMap.tsx
│ │ └── PlotProgressionTracker.tsx
│ ├── PlotPoints/ # Plot point management
│ ├── PlotOutline/ # Plot outline components
│ └── Timeline/ # Timeline visualization
├── hooks/ # Custom plot-related hooks
│ └── usePlotAnalysis.ts
├── types/ # Type definitions
│ └── plot.types.ts
├── store/ # State management
│ ├── plotSlice.ts
│ └── plotSelectors.ts
└── pages/ # Plot-related pages
├── PlotPage.tsx
└── PlotOutlinePage.tsx

````

#### Key Features
- **Plot Analysis Engine**
  - Structure validation
  - Pacing analysis
  - Tension tracking
  - Coherence checking
  - Thematic strength evaluation

- **Plot Visualization Tools**
  - Interactive story structure map
  - Plot progression timeline
  - Character arc visualization
  - Theme distribution analysis

- **Plot Management System**
  - Plot point creation and editing
  - Scene organization
  - Act management
  - Plot outline tools

#### Types and Interfaces
```typescript
// Core plot types
interface PlotPoint {
  id: string;
  title: string;
  description: string;
  chapter: number;
  type: PlotPointType;
  impact: 'major' | 'minor';
  // ... additional properties
}

interface PlotStructure {
  id: string;
  title: string;
  acts: Act[];
  throughlines: Throughline[];
  plotPoints: PlotPoint[];
  dramaticElements: DramaticElement[];
  analysis: PlotAnalysisResult;
}

interface PlotAnalysisResult {
  pacing: number;
  tension: number;
  coherence: number;
  thematicStrength: number;
  suggestions?: string[];
  strengths?: string[];
  weaknesses?: string[];
}
````

#### Usage Example

```typescript
import { usePlotAnalysis } from '@/features/plot/hooks/usePlotAnalysis';
import { PlotStructure } from '@/features/plot/types/plot.types';

const PlotAnalysisComponent = ({ plotStructure }: { plotStructure: PlotStructure }) => {
  const { analysis, loading, error, analyzePlot } = usePlotAnalysis(plotStructure.id);

  // Use the analysis tools
  useEffect(() => {
    analyzePlot(plotStructure);
  }, [plotStructure, analyzePlot]);

  // Render analysis results
  // ...
};
```

## Core Features

- **Advanced Text Editor**

  - Monaco Editor integration for powerful text editing
  - Syntax highlighting and code folding
  - Large document support with segmentation
  - Auto-save functionality
  - Text formatting toolbar with Markdown support
  - Reference management system
  - Real-time statistics panel
  - Focus mode for distraction-free writing

- **Text Analysis**

  - Character detection and relationship mapping
  - Theme analysis and pattern recognition
  - Plot structure visualization
  - Writing style metrics

- **Analysis Systems**

  - Basic text metrics and readability analysis
  - Dramatica story theory integration
  - Domain-specific pattern analysis
  - Sentiment and emotional arc tracking
  - Multi-stage analysis pipeline
  - Real-time analysis updates

- **Story Development**

  - World building system
  - Timeline management and visualization
  - Narrative framework tools
  - Custom framework creation
  - Genre-specific templates
  - Story structure validation

- **Character & Relationship Tools**

  - Character development workspace
  - Belief system analysis
  - Multi-dimensional relationship mapping
  - Character arc tracking
  - Interactive character worksheets
  - Motivation analysis system

- **Creative Assistance**

  - AI Muse Assistant
  - Brainstorming canvas
  - Guided narrative frameworks
  - Real-time creative feedback
  - Style-matching recommendations
  - Scene generation assistance

- **Collaboration Features**

  - Real-time collaborative workspace
  - Version control system
  - Comment and feedback integration
  - Role-based access control
  - Collaborative brainstorming tools

- **Project Management**

  - Writing goals and progress tracking
  - Achievement system
  - Project metrics and statistics
  - Session analysis
  - Status tracking dashboard

- **Local-First Architecture**
  - IndexedDB for document storage
  - Offline-first functionality
  - Local LLM integration via Ollama
  - Zero external API dependencies

### Analysis Engines

The application features several specialized analysis engines:

- **Dramatica Analysis System**

  - Story theory analysis implementation
  - Character and plot structure validation
  - Theme and narrative pattern detection

- **Domain Analysis System**

  - Character detection and relationship mapping
  - Scene analysis and structure validation
  - Theme detection and tracking
  - Trait analysis for characters

- **Pipeline Analysis System**

  - Configurable analysis pipeline
  - Context validation and management
  - Multi-stage analysis coordination
  - Analysis engine configuration

- **Custom Analysis System**
  - Emotion detection and tracking
  - Custom rule implementation
  - Specialized analysis patterns

### Visualization Tools

The application provides powerful visualization components:

- **Network Visualization**

  - Character relationship network graphs
  - Interactive node exploration
  - Relationship strength indicators
  - Dynamic graph layout

- **Distribution Analysis**

  - Theme distribution charts
  - Pattern frequency visualization
  - Interactive data exploration
  - Statistical analysis display

- **Emotional Arc Tracking**
  - Sentiment progression visualization
  - Emotional journey mapping
  - Scene-by-scene analysis
  - Trend identification

### AI Integration

- Local LLM via Ollama
- Context-aware suggestions
- Style matching
- Creative assistance
- Scene generation

### Collaboration Tools

- Real-time collaboration system
- Version control
- Comment system
- Role management
- Brainstorming tools

### Project Selection

- **Project Dropdown**
  - Located in the top-left corner of the application
  - Provides quick access to all projects
  - Shows current project name
  - Keyboard navigation support
  - Recent projects section
  - Project status indicators

### Project Navigation

- **Dropdown Features**
  - Quick project switching
  - Project status indicators (saved/unsaved)
  - Keyboard shortcuts for navigation
  - Search/filter functionality
  - Recent projects section
  - Project metadata display

### Project Management

- **Project Actions**
  - Create new project
  - Import existing project
  - Export project
  - Project settings access
  - Quick save functionality
  - Project status tracking

### Project Interface Integration

- **Header Integration**

  - Project selection dropdown in main toolbar
  - Project-specific actions
  - Status indicators
  - Quick access to project settings
  - Integration with global navigation

- **Toolbar Components**
  - Project selection dropdown
  - Save/autosave indicators
  - Project-specific actions
  - Settings access
  - Export/import functionality

## Tech Stack

### Frontend

- **Core**: React 18.2.0 + Vite
- **Editor**: Monaco Editor
- **State Management**:
  - Recoil for global state
  - Redux Toolkit for complex state flows
  - Zustand for local state

### UI Components

- **Primary UI**: Material-UI (MUI)
- **Additional UI Frameworks**:
  - Material-UI (MUI) components
  - Emotion for styled components
  - TailwindCSS for utility classes

### Dashboard Components

- **Overview Panels**: Material-UI cards and grids
- **Analytics Widgets**: Chart.js and D3.js visualizations
- **Action Centers**: MUI speed dial and button groups
- **Insight Displays**: Recharts and custom visualization components

### Data Visualization

- Chart.js + React-ChartJS-2
- D3.js for complex visualizations
- Recharts for statistical charts
- Vis.js for network graphs

### Natural Language Processing

- Stanza for linguistic analysis
- AllenNLP for coreference resolution
- Flair for named entity recognition
- Ollama for local LLM inference

### Storage & State

- IndexedDB for document persistence
- WebSocket for real-time updates
- Redis for caching (optional)

## Development and Testing

### Testing Setup

- Vitest as primary test runner
- Testing Library for component testing
- Vitest-axe for accessibility testing
- MSW for API mocking
- Visual regression testing for UI components
- Network interception for API testing
- Organized test directory structure:

```

/**tests**/
├── unit/
├── integration/
├── e2e/
├── utils/
└── fixtures/

```

## Performance Optimizations

- Document segmentation at 15k words
- Multi-stage analysis pipeline
- Analysis result caching
- Virtualized list rendering
- Memoized components
- Lazy loading
- Web Workers for computations
- Real-time update optimization

## Code and Style

### Import Conventions

- Design System: `'design-system/[category]/[component]'`
- Features: `'features/[feature]/[type]/[component]'`
- Hooks: `'hooks/[hook]'`
- Styles: `'styles/[category]/[file]'`
- Consistent import ordering:
  1. React and external libraries
  2. Design system components
  3. Feature components
  4. Hooks
  5. Types
  6. Styles

### Code Style Enforcement

- ESLint for linting with custom rules
- Prettier for consistent formatting
- TypeScript for type safety
- Pre-commit hooks for style checks
- CI/CD pipeline integration

## Style Organization

### General Guidelines

- Use SCSS modules for component-specific styles
- Global variables and mixins in styles/abstracts
- Follow BEM naming convention for classes
- Use CSS custom properties for theming

### Editor Styles

```scss
// Base editor styles
.editorContainer {
  display: flex;
  flex-direction: column;
  height: 100vh;
  width: 100%;
  background-color: var(--background-paper);
}

// Content area styles
.contentArea {
  flex: 1;
  display: flex;
  min-height: 0;
  overflow: hidden;
  background-color: var(--background-paper);
}

// Stats panel styles
.statsPanel {
  width: 280px;
  flex-shrink: 0;
  border-right: 1px solid var(--border-color);
  background-color: var(--background-paper);
  overflow-y: auto;
}

// Monaco editor styles
.editor {
  flex: 1;
  position: relative;
  min-height: 0;

  :global {
    .monaco-editor {
      position: absolute !important;
      width: 100% !important;
      height: 100% !important;
    }
  }
}
```

## Type Organization

### Editor Types

```typescript
// Core editor types
interface EditorProps {
  initialContent?: string;
  onChange?: (content: string) => void;
  onSave?: (content: string) => void;
}

// Editor stats types
interface EditorStats {
  words: number;
  sentences: number;
  paragraphs: number;
  readability: {
    grade: number;
    level: string;
  };
  readingLevel: string;
  writingStyle: string;
  characters?: Character[];
  scenes?: Scene[];
  themes?: Theme[];
  emotions?: Emotion[];
  storyPoints?: StoryPoint[];
  styleMetrics?: StyleMetrics;
  references?: Reference[];
}

// Reference types
interface Reference {
  id: string;
  title: string;
  selectedText: string;
  comment?: string;
  files: Array<{
    id: string;
    name: string;
    type: 'url' | 'image' | 'text' | 'video' | 'music';
    url: string;
  }>;
}

// Analysis types
interface AnalysisParams {
  documentId: string;
  content: string;
  segments: DocumentSegment[];
  lastAnalysisState: Partial<AnalysisResult>;
  onAnalysisComplete?: (result: AnalysisResult) => void;
}
```

## Configuration

### Editor Configuration

The editor configuration is managed through `editorConfig.ts`:

```typescript
interface EditorSettings {
  theme: string;
  fontSize: number;
  lineHeight: number;
  fontFamily: string;
  wordWrap: 'on' | 'off' | 'wordWrapColumn' | 'bounded';
  minimap: boolean;
  lineNumbers: 'on' | 'off' | 'relative';
  rulers: number[];
  tabSize: number;
  insertSpaces: boolean;
  autoSave: boolean;
  autoSaveInterval: number;
  formatOnSave: boolean;
  formatOnPaste: boolean;
  formatOnType: boolean;
}

interface DocumentManagerConfig {
  segmentSize: number;
  loadThreshold: number;
  memoryWarningThreshold: number;
  checkInterval: number;
}
```

### Theme Configuration

```typescript
interface EditorTheme {
  name: string;
  label: string;
  colors: {
    background: string;
    foreground: string;
    cursor: string;
    selection: string;
    lineNumbers: string;
    lineHighlight: string;
  };
}
```

## Context Management

### Editor Context

The `EditorContext` provides global editor state and functionality:

```typescript
interface EditorContextValue {
  // Document state
  content: string;
  setContent: (content: string) => void;
  isDirty: boolean;
  setIsDirty: (isDirty: boolean) => void;

  // Editor state
  isLoading: boolean;
  isSaving: boolean;
  isAnalyzing: boolean;

  // Document metadata
  wordCount: number;
  readingTime: number;
  lastSaved: Date | null;

  // Analysis state
  analysis: AnalysisResult | null;
  analysisProgress: AnalysisProgress | null;

  // Actions
  save: () => Promise<void>;
  analyze: () => Promise<void>;
  format: () => void;
  undo: () => void;
  redo: () => void;
}
```

### Provider Setup

```typescript
const EditorProvider: React.FC<EditorProviderProps> = ({ children }) => {
  // State management
  const [content, setContent] = useState('');
  const [isDirty, setIsDirty] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [analysisProgress, setAnalysisProgress] = useState<AnalysisProgress | null>(null);

  // Document stats
  const { wordCount, readingTime } = useDocumentStats(content);

  // Actions
  const save = useCallback(async () => {
    setIsSaving(true);
    try {
      await documentManager.save(content);
      setIsDirty(false);
      setLastSaved(new Date());
    } finally {
      setIsSaving(false);
    }
  }, [content]);

  const analyze = useCallback(async () => {
    setIsAnalyzing(true);
    try {
      const result = await analysisEngine.analyze(content);
      setAnalysis(result);
    } finally {
      setIsAnalyzing(false);
    }
  }, [content]);

  const value = {
    content,
    setContent,
    isDirty,
    setIsDirty,
    isLoading,
    isSaving,
    isAnalyzing,
    wordCount,
    readingTime,
    lastSaved,
    analysis,
    analysisProgress,
    save,
    analyze,
    format,
    undo,
    redo,
  };

  return <EditorContext.Provider value={value}>{children}</EditorContext.Provider>;
};
```

## Hooks

### Editor Hooks

#### useEditorState

```typescript
const useEditorState = () => {
  const context = useContext(EditorContext);
  if (!context) {
    throw new Error('useEditorState must be used within an EditorProvider');
  }
  return context;
};
```

#### useAutoSave

```typescript
const useAutoSave = (content: string, interval: number = 30000) => {
  const { save, isDirty } = useEditorState();

  useEffect(() => {
    if (!isDirty) return;

    const timer = setTimeout(save, interval);
    return () => clearTimeout(timer);
  }, [content, interval, isDirty, save]);
};
```

#### useEditorAnalysis

```typescript
const useEditorAnalysis = () => {
  const { content, analysis, isAnalyzing, analyze } = useEditorState();

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      if (content && !isAnalyzing) {
        analyze();
      }
    }, 1000);

    return () => clearTimeout(debounceTimer);
  }, [content, isAnalyzing, analyze]);

  return { analysis, isAnalyzing };
};
```

#### useEditorShortcuts

```typescript
const useEditorShortcuts = () => {
  const { save, undo, redo, format } = useEditorState();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        switch (e.key.toLowerCase()) {
          case 's':
            e.preventDefault();
            save();
            break;
          case 'z':
            e.preventDefault();
            if (e.shiftKey) {
              redo();
            } else {
              undo();
            }
            break;
          case 'shift+alt+f':
            e.preventDefault();
            format();
            break;
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [save, undo, redo, format]);
};
```

#### useWordCount

```typescript
const useWordCount = (content: string) => {
  const [stats, setStats] = useState({
    words: 0,
    sentences: 0,
    paragraphs: 0,
    readingTime: 0,
  });

  useEffect(() => {
    const words = content.trim().split(/\s+/).length;
    const sentences = content.split(/[.!?]+/).length;
    const paragraphs = content.split(/\n\s*\n/).length;
    const readingTime = Math.ceil(words / 200); // Average reading speed

    setStats({
      words,
      sentences,
      paragraphs,
      readingTime,
    });
  }, [content]);

  return stats;
};
```

## Best Practices

1. One component per file
2. Consistent import ordering:

   - React and external libraries
   - Design system components
   - Feature components
   - Hooks
   - Types
   - Styles

3. Consistent export pattern:

   - Named exports for components
   - Default exports in index.ts files

4. Component Structure:
   - Props interface
   - Component definition
   - Helper functions
   - Styles import

## Performance Considerations

- Document segmentation at 10k words
- Incremental analysis updates
- IndexedDB for large document handling
- WebWorkers for heavy computations

## Contributing

1. Create a feature branch
2. Make your changes
3. Run tests and ensure coverage requirements are met
4. Submit a pull request

## License

MIT

## Development Setup

### Virtual Environment

The project uses a single consolidated virtual environment located at `.venv` in the project root. To set up the environment:

1. Ensure you have Python 3.8+ installed

### Virtual Environment

The project uses a single consolidated virtual environment located at `.venv` in the project root. To set up the environment:

1. Ensure you have Python 3.8+ installed

### Virtual Environment

The project uses a single consolidated virtual environment located at `.venv` in the project root. To set up the environment:

1. Ensure you have Python 3.8+ installed

### Prevention Measures

- Git pre-commit hook prevents committing backup files
- `.gitignore` patterns exclude backup files from version control
- Automated cleanup runs during CI/CD pipeline

### Backup File Patterns

The following patterns are considered backup files:

- `*.bak`
- `*.old`
- `*.tmp`
- `*temp*`
- `*backup*`
- `*copy*`
- `~*`
- `*.orig`

### Best Practices

1. Use version control instead of backup files
2. Run cleanup scripts regularly
3. Review archived backups periodically
4. Delete archived backups older than 90 days

## Character Categorization System

The application implements a comprehensive character categorization system:

1. **Primary Role Categories**: Protagonist, Antagonist, Supporting, Minor
2. **Dramatica Character Types**: Protagonist, Antagonist, Guardian, Contagonist, Reason, Emotion, Sidekick, Skeptic
3. **Relationship Types**: Friend, Enemy, Family, Colleague, Romantic, Mentor, Rival
4. **Character Trait Categories**: Personality, Physical, Behavioral
5. **Dramatic Function Categories**: Archetype, Motivation, Methodology, Evaluation Style, Problem-Solving Style
6. **Development Categories**: Arc Stage, Emotional State, Motivation, Conflict Status, Goals
7. **Relationship Dynamics**: Trust, Conflict, Power, Intimacy, Development
8. **Analysis Confidence Levels**: Source, Confidence score, Evidence strength, Pattern frequency

## Editor Components

### Main Editor (`Editor.tsx`)

- Monaco Editor integration for advanced text editing
- Real-time statistics tracking
- Document segmentation for large files
- Theme integration (light/dark modes)
  - Auto-save functionality
- Focus mode support
- Reference management

### Editor Toolbar (`EditorToolbar.tsx`)

- Save functionality with status indicator
- Focus mode toggle
- Statistics panel toggle
- Reference creation tool (active when text is selected)
- File upload functionality
- Material icons for better visibility
- Responsive button states

### Format Toolbar (`EditorFormatToolbar.tsx`)

- Text formatting options:
  - Bold (Ctrl+B)
  - Italic (Ctrl+I)
  - Underline (Ctrl+U)
  - Strikethrough
  - Headings (H1-H3)
  - Lists (bullet and numbered)
  - Block quotes
- Font size selection
- Markdown syntax support

### Statistics Panel (`EditorStats.tsx`)

- Tabbed interface with:
  - Metrics tab
    - Word count
    - Sentence count
    - Paragraph count
    - Readability grade
    - Reading level
    - Writing style
  - Connections tab
    - Character references
    - Location references
  - References tab
    - Collapsible reference list
    - Reference details view
    - Quick navigation to referenced text

### Reference System (`ReferenceModal.tsx`)

- Modal interface for reference creation
- Support for multiple reference types:
  - URLs
  - Images
  - Text files
  - Videos
  - Music
- Reference metadata:
  - Title
  - Comments
  - Selected text preview
  - File attachments
- Position tracking for text navigation

### Editor Styles

- Responsive layout with three panels
- Collapsible sidebars
- Dark/light theme support
- Material design influences
- Smooth transitions and animations
- Accessibility considerations
- Focus states and keyboard navigation

## UI Components

### Stats Cards

- **Layout**:

  - Circular icon container (48x48px)
  - Proper spacing between elements (24px gap)
  - Text containment with ellipsis overflow
  - Responsive width handling

- **Typography**:

  - Bold numbers (700 weight)
  - Medium titles (500 weight)
  - Proper line height for readability
  - Ellipsis for long text

- **Theming**:
  - Dark theme compatible
  - Proper contrast ratios
  - Consistent color palette
  - Smooth hover transitions

### Filter Components

- **Inputs**:

  - Theme-aware backgrounds
  - Proper text contrast
  - Clear hover states
  - Consistent border colors

- **Dropdowns**:
  - Theme-compatible menus
  - Proper hover states
  - Selected item highlighting
  - Clear visual hierarchy

# Story Analysis Engine

A sophisticated text analysis engine for narrative content, built with TypeScript and React.

## Features

### Core Analysis Components

- **Character Analysis**

  - Character detection and profiling
  - Relationship mapping between characters
  - Trait analysis and personality insights
  - Character arc tracking

- **Plot Analysis**

  - Scene detection and segmentation
  - Plot structure identification
  - Story arc mapping
  - Key story points detection

- **Theme Analysis**

  - Theme detection and strength measurement
  - Thematic relationship mapping
  - Context-aware theme tracking
  - Theme development analysis

- **Emotion Analysis**

  - Overall emotional arc tracking
  - Character-specific emotion detection
  - Scene-level emotional analysis
  - Emotional intensity measurement

- **Scene Analysis**
  - Scene boundary detection
  - Scene type classification
  - Transition analysis
  - Scene relationship mapping

### Technical Features

- **Modular Architecture**

  - Independent analysis components
  - Pluggable analysis pipeline
  - Extensible detector system
  - Configurable analysis parameters

- **Advanced Context Management**

  - Robust context validation
  - Progress tracking and reporting
  - Caching for intermediate results
  - Error handling and recovery

- **Performance Optimization**
  - Efficient text processing
  - Parallel analysis capabilities
  - Memory-efficient data structures
  - Configurable processing limits

## Architecture

### Analysis Pipeline

```
Input Text → Context Creation → Validation → Analysis Pipeline → Results
                                            ├─ Scene Analysis
                                            ├─ Character Analysis
                                            ├─ Plot Analysis
                                            ├─ Theme Analysis
                                            └─ Emotion Analysis
```

### Component Structure

```
src/
├── analysis/
│   ├── config/
│   │   └── AnalysisConfig.ts       # Configuration interfaces and defaults
│   ├── context/
│   │   ├── context.ts             # Analysis context management
│   │   └── contextValidator.ts    # Context validation logic
│   └── engines/
│       ├── AnalysisEngine.ts      # Main analysis orchestrator
│       └── dramatica/
│           ├── characterDetector.ts
│           ├── emotionDetector.ts
│           ├── plotDetector.ts
│           ├── relationshipAnalyzer.ts
│           ├── sceneAnalyzer.ts
│           ├── themeAnalyzer.ts
│           └── traitAnalyzer.ts
```

## Getting Started

### Installation

```bash
npm install
```

### Configuration

The analysis engine can be configured through `AnalysisConfig`:

```typescript
const config: AnalysisConfig = {
  minConfidence: 0.5,
  maxIterations: 3,
  timeout: 30000,
  logLevel: 'info',

  characterAnalysis: {
    enabled: true,
    minMentions: 2,
    minConfidence: 0.5,
    relationshipAnalysis: true,
    traitAnalysis: true,
  },
  // ... additional configuration options
};
```

### Basic Usage

```typescript
import { AnalysisEngine } from './analysis/engines/AnalysisEngine';
import { defaultConfig } from './analysis/config/AnalysisConfig';

// Initialize the engine
const engine = new AnalysisEngine(defaultConfig);

// Run analysis
const result = await engine.analyze(text, {
  title: 'Story Title',
  author: 'Author Name',
  genre: 'Fiction',
});

// Access results
const { characters, plot, themes, emotions, scenes } = result.context.results;
```

## Development

### Running Tests

```bash
npm test
```

### Building

```bash
npm run build
```

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgments

- Built with TypeScript and React
- Uses modern web technologies and best practices
- Implements advanced text analysis techniques

## Debugging and Maintenance

### Debugging Mechanisms

- Comprehensive logging system
- Error boundaries for UI components
- Debug mode for detailed state inspection
- Dependency conflict detection tools
- File interaction tracing utilities

### Data/Event Flow Tracing

- Centralized event bus for cross-component communication
- State change logging in development
- Component lifecycle tracking
- Visual flow diagrams in documentation
- Modular tracing utilities

## Scalability and Extensibility

### Adding New Features

- Follow existing feature directory structure
- Use design system components
- Implement new hooks for feature logic
- Add corresponding test files
- Document feature in architecture docs

### Refactoring/Scaling Components

- Analyze component dependencies
- Break down complex components
- Optimize state management
- Implement performance monitoring
- Update documentation accordingly

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Start the development server:

```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser to access the dashboard.

The dashboard provides immediate access to:

- Project management and metrics
- Progress tracking and visualization
- Analysis tools and insights
- Activity monitoring

## Key Components

### Project Management (`ProjectManagement.tsx`)

- Project listing with advanced filtering
- Bulk operations support
- Project statistics visualization
- Template management

### Progress Dashboard (`ProgressDashboard.tsx`)

- Phase tracking with milestones
- Task heatmap visualization
- Trend analysis charts
- Effort and velocity metrics

### Project Analysis (`ProjectAnalysis.tsx`)

- Theme detection and tracking
- Character analysis
- Literary device detection
- Text statistics

### Activity Tracking (`ActivityItem.tsx`, `ActivityFilters.tsx`)

- Detailed activity logging
- Advanced filtering options
- Timeline visualization
- Collaboration tracking

## Custom Hooks

### `useProjectManagement`

- Project state management
- Filtering and sorting logic
- Bulk operations handling
- Statistics calculation

### `useProgressTracking`

- Progress metrics calculation
- Heatmap data generation
- Trend analysis
- Effort tracking

### `useProjectAnalysis`

- Theme analysis
- Character tracking
- Literary device detection
- Text statistics calculation

## Testing

### Unit and Integration Tests

Run tests in watch mode:

```bash
npm run test:watch
```

Run tests with coverage:

```bash
npm run test:coverage
```

View tests in UI mode:

```bash
npm run test:ui
```

### End-to-End Tests

Run e2e tests:

```bash
npm run test:e2e
```

### Test Coverage Requirements

- Global coverage thresholds:

  - Branches: 90%
  - Functions: 90%
  - Lines: 90%
  - Statements: 90%

- Feature-specific thresholds for analysis:
  - Branches: 95%
  - Functions: 95%
  - Lines: 95%
  - Statements: 95%

## Development

### Code Style

- ESLint for linting
- Prettier for code formatting
- TypeScript for type checking

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run format` - Run Prettier
- `npm run type-check` - Run TypeScript type checking

## Project Structure

```
src/
├── App.tsx                  # Main application component
├── main.tsx                # Application entry point
├── index.tsx               # Root component
├── index.html              # HTML template
├── components/             # Shared components
├── docs/                   # Documentation
├── types/                  # TypeScript type definitions
├── services/               # Service layer implementations
├── providers/              # React context providers
├── variants/               # Feature variants/configurations
├── store/                  # State management
├── assets/                 # Static assets
├── __mocks__/             # Jest mock files
├── nlp_backend/           # NLP processing backend
├── config/                # Configuration files
│   ├── theme.ts
│   ├── env.d.ts
│   ├── config.ts
│   └── setupPolyfills.ts
├── pages/                   # Main application pages
│   ├── Dashboard/
│   ├── Editor/
│   ├── Analysis/
│   ├── Timeline/
│   ├── Characters/
│   ├── Locations/
│   ├── PlotOutline/
│   ├── Search/
│   ├── Settings/
│   ├── Help/
│   └── Export/
├── design-system/              # Reusable UI components and styles
│   ├── atoms/                 # Basic building blocks
│   │   ├── Button/
│   │   ├── Icon/
│   │   └── Typography/
│   ├── molecules/            # Combinations of atoms
│   │   ├── Card/
│   │   └── Form/
│   ├── organisms/           # Complex components
│   │   ├── Header/
│   │   └── Sidebar/
│   └── templates/           # Page layouts
│       ├── MainLayout/     # Three-panel layout implementation
│       ├── LeftSidebar/    # Navigation and project selection
│       └── RightSidebar/   # Context-sensitive tools
├── features/                # Feature-specific code
│   ├── overview/           # System & Technical features
│   │   ├── local-processing/
│   │   ├── performance/
│   │   ├── project-management/
│   │   ├── pipeline-analysis/
│   │   ├── collaboration/
│   │   └── goals-tracking/
│   ├── story/              # Plot & Structure features
│   │   ├── plot-structure/
│   │   ├── narrative-analysis/
│   │   ├── world-building/
│   │   ├── timeline/
│   │   └── frameworks/
│   ├── connections/        # Characters & Relationships features
│   │   ├── character-analysis/
│   │   │   ├── primary-roles/
│   │   │   ├── dramatica-types/
│   │   │   ├── relationship-types/
│   │   │   ├── traits/
│   │   │   ├── dramatic-functions/
│   │   │   ├── development/
│   │   │   ├── dynamics/
│   │   │   └── confidence/
│   │   ├── belief-system/
│   │   ├── domain-analysis/
│   │   └── theme-analysis/
│   ├── style/              # Writing & Expression features
│   │   ├── text-analysis/
│   │   ├── stylometric/
│   │   ├── sentiment/
│   │   ├── creative-assistance/
│   │   ├── ai-muse/
│   │   └── dramatica/
│   ├── locations/          # Location management feature
│   │   ├── components/
│   │   ├── hooks/
│   │   └── types/
│   ├── search/            # Search functionality
│   │   ├── components/
│   │   ├── hooks/
│   │   └── types/
│   ├── settings/          # Application settings
│   │   ├── components/
│   │   ├── hooks/
│   │   └── types/
│   ├── help/              # Help documentation
│   │   ├── components/
│   │   └── content/
│   ├── export/            # Export functionality
│   │   ├── components/
│   │   ├── hooks/
│   │   └── types/
│   ├── analysis/           # Analysis feature
│   │   ├── components/     # Feature-specific components
│   │   ├── hooks/         # Feature-specific hooks
│   │   └── types/         # Feature-specific types
│   ├── project/           # Project management feature
│   ├── collaboration/     # Collaboration feature
│   ├── creative/          # Creative feature
│   ├── character/         # Character feature
│   ├── visualization/     # Visualization feature
│   └── ai/                # AI feature
├── analysis/               # Analysis engines and systems
│   ├── engines/           # Core analysis engines
│   │   ├── dramatica/    # Dramatica story theory analysis
│   │   │   └── dramaticaAnalyzer.ts
│   │   ├── domain/      # Domain-specific analysis
│   │   │   ├── characterDetector.ts
│   │   │   ├── relationshipAnalyzer.ts
│   │   │   ├── sceneAnalyzer.ts
│   │   │   ├── themeAnalyzer.ts
│   │   │   └── traitAnalyzer.ts
│   │   ├── pipeline/    # Analysis pipeline system
│   │   │   ├── AnalysisEngine.ts
│   │   │   ├── AnalysisConfig.ts
│   │   │   ├── context.ts
│   │   │   └── contextValidator.ts
│   │   └── custom/      # Custom analysis implementations
│   │       └── emotionDetector.ts
│   └── visualizations/   # Visualization components
│       ├── network/     # Character network visualization
│       │   └── CharacterNetwork.tsx
│       ├── distribution/ # Theme distribution charts
│       │   └── ThemeDistribution.tsx
│       └── emotional-arc/ # Emotional progression tracking
│           └── SentimentProgression.tsx
├── hooks/                  # Shared hooks
├── styles/                 # Global styles
│   ├── abstracts/         # Variables, mixins, functions
│   │   ├── _variables.scss
│   │   └── _mixins.scss
│   └── global/            # Global style rules
└── utils/                 # Utility functions and helpers
```

```

This update reflects the recent changes in the codebase, including the reorganization of the `features` directory and the updates to import paths. If there are any additional details or sections you'd like to include, please let me know!
```
