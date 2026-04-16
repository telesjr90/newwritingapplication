# Narrative Analysis System

The Narrative Analysis System is a comprehensive suite of components and services designed to analyze and visualize narrative elements in text. It provides insights into story structure, character journeys, throughlines, themes, and narrative consistency.

## Components

### NarrativeAnalysis
The main container component that orchestrates the display of all narrative analysis results.

```tsx
import { NarrativeAnalysis } from './components/analysis/NarrativeAnalysis';

<NarrativeAnalysis
  text="Your story text here"
  onClose={() => {/* handle close */}}
/>
```

#### Props
- `text: string` - The text to analyze
- `onClose?: () => void` - Optional callback for when the analysis view is closed

### NarrativeNode
A component that displays individual story points with their metadata and evidence.

```tsx
import { NarrativeNode } from './components/analysis/NarrativeNode';

<NarrativeNode
  data={storyPoint}
  isSelected={false}
  onClick={() => {/* handle click */}}
/>
```

#### Props
- `data: StoryPoint` - The story point data to display
- `isSelected?: boolean` - Whether the node is currently selected
- `onClick?: () => void` - Optional click handler

## Services

### NarrativeAnalyzer
A service that handles the core narrative analysis functionality.

```typescript
import { NarrativeAnalyzer } from './services/NarrativeAnalyzer';

const analyzer = new NarrativeAnalyzer(mlModel);
const result = await analyzer.analyzeNarrative(text, options);
```

#### Methods
- `analyzeNarrative(text: string, options?: NarrativeAnalysisOptions): Promise<NarrativeAnalysisResult>`
- `extractStoryPoints(text: string, options?: Pick<NarrativeAnalysisOptions, 'minConfidence' | 'maxStoryPoints'>): Promise<StoryPoint[]>`
- `analyzeCharacterJourneys(text: string, characterIds: string[]): Promise<CharacterJourney[]>`
- `analyzeThroughlines(text: string, points?: StoryPoint[]): Promise<Throughline[]>`
- `extractThemes(text: string, options?: Pick<NarrativeAnalysisOptions, 'minConfidence'>): Promise<Theme[]>`
- `checkConsistency(text: string, context?: NarrativeContext): Promise<ConsistencyIssue[]>`

## Hooks

### useNarrativeAnalysis
A custom hook that provides access to narrative analysis functionality and state.

```typescript
import { useNarrativeAnalysis } from './hooks/useNarrativeAnalysis';

const {
  storyPoints,
  characterJourneys,
  throughlines,
  themes,
  consistency,
  status,
  error,
  analyzeNarrative,
  extractStoryPoints,
  analyzeCharacterJourneys,
  analyzeThroughlines,
  extractThemes,
  checkConsistency
} = useNarrativeAnalysis();
```

## Types

### Core Types
```typescript
interface StoryPoint {
  id: string;
  text: string;
  type: StoryPointType;
  confidence: number;
  metadata?: Record<string, string>;
  evidence?: Evidence[];
}

interface CharacterJourney {
  characterId: string;
  characterName: string;
  duration: number;
  states: CharacterState[];
}

interface Throughline {
  id: string;
  type: string;
  description: string;
  progression: {
    start: number;
    end: number;
    milestones: Milestone[];
  };
}

interface Theme {
  id: string;
  name: string;
  description: string;
  occurrences: ThemeOccurrence[];
}

interface ConsistencyIssue {
  id: string;
  description: string;
  severity: number;
  locations: Location[];
  suggestions: string[];
}
```

## Usage Examples

### Basic Analysis
```typescript
const MyComponent = () => {
  const { analyzeNarrative, storyPoints, status } = useNarrativeAnalysis();

  useEffect(() => {
    analyzeNarrative('Your story text here');
  }, []);

  if (status === 'loading') {
    return <div>Analyzing...</div>;
  }

  return (
    <div>
      {storyPoints.map(point => (
        <NarrativeNode key={point.id} data={point} />
      ))}
    </div>
  );
};
```

### Character Journey Analysis
```typescript
const CharacterJourneyView = ({ characterIds }) => {
  const { analyzeCharacterJourneys, characterJourneys } = useNarrativeAnalysis();

  useEffect(() => {
    analyzeCharacterJourneys('Your story text here', characterIds);
  }, [characterIds]);

  return (
    <div>
      {characterJourneys.map(journey => (
        <div key={journey.characterId}>
          <h3>{journey.characterName}</h3>
          {journey.states.map((state, index) => (
            <div key={index}>
              {state.type}: {state.text}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
};
```

### Theme Analysis
```typescript
const ThemeView = () => {
  const { extractThemes, themes } = useNarrativeAnalysis();

  useEffect(() => {
    extractThemes('Your story text here', { minConfidence: 0.7 });
  }, []);

  return (
    <div>
      {themes.map(theme => (
        <div key={theme.id}>
          <h3>{theme.name}</h3>
          <p>{theme.description}</p>
          <h4>Occurrences:</h4>
          {theme.occurrences.map((occurrence, index) => (
            <div key={index}>
              {occurrence.text} ({Math.round(occurrence.strength * 100)}%)
            </div>
          ))}
        </div>
      ))}
    </div>
  );
};
```

## Styling
The components use CSS variables for theming. You can customize the appearance by overriding these variables:

```css
:root {
  --background-color: #ffffff;
  --surface-color: #f5f5f5;
  --surface-color-alt: #e0e0e0;
  --text-color: #333333;
  --text-color-secondary: #666666;
  --primary-color: #1976d2;
  --primary-color-light: #bbdefb;
  --error-color: #d32f2f;
  --error-color-light: #ffcdd2;
  --warning-color: #f57c00;
  --warning-color-light: #ffe0b2;
  --success-color: #388e3c;
  --success-color-light: #c8e6c9;
  --info-color: #0288d1;
  --info-color-light: #b3e5fc;
  --accent-color: #7c4dff;
  --accent-color-light: #e8e4f3;
  --border-color: #e0e0e0;
  --heading-color: #424242;
}
```

## Testing
The components and services are thoroughly tested using Jest and React Testing Library. Run the tests with:

```bash
npm test
```

## Contributing
When contributing to the Narrative Analysis System:

1. Follow the existing code style and naming conventions
2. Add tests for any new functionality
3. Update documentation when making changes
4. Use TypeScript for type safety
5. Follow React best practices and hooks guidelines
## License
This project is licensed under the MIT License - see the LICENSE file for details.
