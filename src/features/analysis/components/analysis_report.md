# React Component Analysis

## AnalysisController

### Props
- websocketUrl: string;

### Hooks Usage
#### React Hooks
- useAnalysisWebSocket(
- useCallback(

### JSX Elements
- CharacterNetwork
- button
- p
- textarea
- div
- Character
- any
- span
- CharacterMetrics
- h3
- string
- Relationship
- AnalysisControllerProps
- CharacterTimeline

### Component Relationships
- Used by AnalysisController

---

## TabPanel

### Props
- children?: React.ReactNode;
- index: number;
- value: number;

### Hooks Usage
#### React Hooks
- useEditorAnalysis(
- useState(
- useCallback(

### JSX Elements
- CharacterAnalysisPanel
- TabPanel
- button
- ThemeAnalysisPanel
- AnalysisHistory
- div
- StoryPointsPanel
- span
- AnalysisConfig
- AnalysisDashboardProps
- EmotionAnalysisPanel
- RealTimeAnalysis
- StyleMetricsPanel
- AnalysisProgress
- SceneAnalysisPanel

### Component Relationships
- Used by AnalysisDashboard
- Used by DomainAnalysisContent

---

## AnalysisErrorBoundary

### Hooks Usage
### JSX Elements
- Alert
- Props

---

## StyledForm

### Props
- config: AnalysisConfig;
- onConfigChange: (config: AnalysisConfig) => void;
- onSubmit: () => void;
- isSubmitting?: boolean;

### Hooks Usage
### JSX Elements
- FormControlLabel
- Select
- StyledForm
- Typography
- AnalysisFormProps
- Button
- HTMLInputElement
- Grid
- Box

### Component Relationships
- Used by AnalysisForm

---

## AnalysisHistory

### Props
- history: Array<{
- timestamp: Date;
- result: AnalysisResult;

### Hooks Usage
### JSX Elements
- IconButton
- Card
- React
- Typography
- RestoreIcon
- List
- AnalysisHistoryProps
- ListItem
- ListItemText
- Divider

### Component Relationships
- Used by AnalysisDashboard
- Used by AnalysisHistory

---

## AnalysisPanel

### Props
- documentId: string;

### Hooks Usage
#### React Hooks
- useAnalysisState(

### JSX Elements
- Box
- AnalysisPanelProps
- AnalysisResults
- AnalysisToolbar

### Component Relationships
- Used by AnalysisPanel
- Used by SceneAnalysisPanel
- Used by StoryPointsPanel

---

## defaultTimeouts

### Props
- text: string;
- onAnalysisComplete?: (results: CompleteAnalysis) => void;
- onAnalysisProgress?: (progress: AnalysisProgress) => void;
- onAnalysisError?: (error: Error) => void;
- features?: AnalysisFeature[];
- timeouts?: Partial<StageTimeouts>;
- priorities?: Array<'high' | 'medium' | 'low'>;

### Hooks Usage
#### React Hooks
- useEffect(
- useCallback(

### JSX Elements
- ThemeGraph
- BrushIcon
- DetailedAnalysis
- Typography
- StyleList
- Button
- AnalysisProgress
- Partial
- Error
- PeopleIcon
- BasicAnalysis
- string
- Box
- StyleMetrics
- AnalysisPipelineProps
- CharacterNetwork
- AnalysisTabs
- LinearProgress
- CompleteAnalysis
- AutoStoriesIcon
- StageTimeouts
- ThemeList
- CharacterList

---

## AnalysisProgress

### Props
- progress: number;
- className?: string;

### Hooks Usage
### JSX Elements
- LinearProgress
- div
- Tooltip
- span
- AnalysisProgressProps

### Component Relationships
- Used by AnalysisDashboard
- Used by AnalysisPipeline
- Used by AnalysisProgress

---

## AnalysisResults

### Props
- isLoading: boolean;
- results: AnalysisResult[];
- error: string | null;

### Hooks Usage
### JSX Elements
- Box
- AnalysisResultsProps
- AnalysisChart
- AnalysisTable

### Component Relationships
- Used by AnalysisPanel
- Used by AnalysisResults

---

## nodeTypes

### Props
- content: string;

### Hooks Usage
#### React Hooks
- useBeliefAnalysis(
- useNodesState(
- useCallback(
- useEdgesState(
- useEffect(

### JSX Elements
- ul
- li
- p
- div
- Background
- span
- h3
- BeliefAnalysisProps
- strong
- ReactFlow
- Controls

---

## BeliefGraph

### Props
- beliefs: BeliefNode[];
- relations: BeliefRelation[];
- onNodeSelect?: (node: BeliefNode) => void;
- onRelationSelect?: (relation: BeliefRelation) => void;
- viewMode?: '2d' | '3d';
- interactionMode?: 'pan' | 'select' | 'edit';
- theme?: 'light' | 'dark';

### Hooks Usage
#### React Hooks
- useResizeObserver(
- useEffect(

### JSX Elements
- HTMLDivElement
- svg
- BeliefGraphProps
- SVGSVGElement
- div
- d3
- any
- string

### Component Relationships
- Used by BeliefGraph
- Used by BeliefGraphUpdater
- Used by BeliefSystemAnalysisView

---

## clusters

### Hooks Usage
### JSX Elements
- ClusterConfig
- string
- d3

---

## nodeId

### Hooks Usage
### JSX Elements
- string
- ControlConfig

---

## now

### Hooks Usage
### JSX Elements
- string
- OptimizationConfig

---

## links

### Hooks Usage
### JSX Elements
- SVGSVGElement
- d3
- RenderConfig

---

## now

### Hooks Usage
### JSX Elements
- string
- UpdateConfig
- void

---

## BeliefGraphUpdater

### Props
- initialNodes: BeliefNode[];
- onNodeUpdate: (nodeId: string, weight: number) => void;
- updateThreshold?: number;
- batchSize?: number;

### Hooks Usage
#### React Hooks
- useEffect(
- useCallback(

### JSX Elements
- BeliefGraphState
- span
- div
- h3

---

## targetTransform

### Hooks Usage
### JSX Elements
- SVGSVGElement
- ZoomConfig
- Element

---

## BeliefMetrics

### Props
- metrics: {
- coherence: number;
- stability: number;
- impact: number;
- evidence: number;
- confidence: number;

### Hooks Usage
### JSX Elements
- Card
- LinearProgress
- BeliefMetricsProps
- Stack
- Typography
- Box

### Component Relationships
- Used by BeliefMetrics
- Used by DomainAnalysisContent

---

## BeliefNetworkGraph

### Props
- beliefs: Belief[];
- relations: BeliefRelation[];
- width?: number;
- height?: number;
- onBeliefClick?: (belief: Belief) => void;
- onRelationClick?: (relation: BeliefRelation) => void;

### Hooks Usage
#### React Hooks
- useEffect(

### JSX Elements
- HTMLDivElement
- BeliefNetworkGraphProps
- SVGGElement
- br
- svg
- SVGSVGElement
- div
- SVGTextElement
- any
- strong
- Belief

### Component Relationships
- Used by BeliefNetworkGraph

---

## BeliefNode

### Props
- data: {
- belief: Belief;

### Hooks Usage
### JSX Elements
- ul
- BeliefNodeProps
- li
- div
- Handle
- span

### Component Relationships
- Used by BeliefNode

---

## BeliefSystemAnalysisView

### Hooks Usage
#### React Hooks
- useState(
- useAnalysis(
- useEffect(

### JSX Elements
- ErrorBoundary
- h1
- header
- PatternList
- section
- Loader
- p
- div
- MetricsDisplay
- BeliefGraph
- h3
- string
- h2
- BeliefAnalysisResult

---

## BiasPatternList

### Props
- patterns: BiasPattern[];
- selectedPatternId?: string | null;
- onPatternSelect?: (patternId: string) => void;
- className?: string;

### Hooks Usage
### JSX Elements
- ul
- li
- svg
- p
- div
- h4
- path
- span
- h3

---

## CategoryFilter

### Props
- categories: AnalysisCategory[];
- onCategoryChange: (categories: string[]) => void;
- onFilterChange: (categoryId: string, filters: Record<string, any>) => void;

### Hooks Usage
#### React Hooks
- useCallback(

### JSX Elements
- div
- label
- input
- span
- style
- Set
- h3
- string
- CategoryFilterProps

### Component Relationships
- Used by CategoryFilter

---

## CharacterAnalysis

### Hooks Usage
#### React Hooks
- useCharacterDetection(

### JSX Elements
- CharacterDetail
- div
- Character
- CharacterRelationshipGraph
- CharacterList

### Component Relationships
- Used by AnalysisDashboard
- Used by CharacterAnalysisPanel
- Used by ProjectAnalysis

---

## CharacterAnalysisPanel

### Props
- documentId: string;
- content: string;

### Hooks Usage
#### React Hooks
- useCharacterAnalysis(

### JSX Elements
- CharacterRelationships
- div
- CharacterAnalysisPanelProps
- CircularProgress
- h2
- CharacterList

### Component Relationships
- Used by AnalysisDashboard
- Used by CharacterAnalysisPanel

---

## CharacterDetail

### Props
- character: Character;

### Hooks Usage
### JSX Elements
- CharacterDetailProps
- p
- div
- h4
- span
- h3
- h2

### Component Relationships
- Used by CharacterAnalysis
- Used by CharacterDetail
- Used by StoryAnalysis

---

## CharacterList

### Props
- characters: Character[];

### Hooks Usage
### JSX Elements
- CharacterListProps
- div
- h4
- span
- h3
- string

### Component Relationships
- Used by AnalysisPipeline
- Used by CharacterAnalysis
- Used by CharacterAnalysisPanel
- Used by CharacterList

---

## CharacterNetwork

### Props
- data: GraphData;
- onNodeClick?: (node: GraphNode) => void;
- onLinkClick?: (link: GraphLink) => void;

### Hooks Usage
#### React Hooks
- useCallback(
- useEffect(

### JSX Elements
- div
- CharacterNetworkProps
- GraphNode
- GraphData
- ForceGraph2D

### Component Relationships
- Used by AnalysisController
- Used by AnalysisPipeline
- Used by CharacterNetwork
- Used by StoryAnalysis

---

## CharacterRelationshipGraph

### Props
- characters: Character[];
- relationships: Relationship[];
- selectedCharacter: Character | null;
- onCharacterSelect: (character: Character) => void;

### Hooks Usage
#### React Hooks
- useEffect(

### JSX Elements
- SVGSVGElement
- div
- h2
- svg

### Component Relationships
- Used by CharacterAnalysis

---

## CharacterRelationships

### Props
- characters: Character[];
- relationships: Relationship[];

### Hooks Usage
#### React Hooks
- useEffect(

### JSX Elements
- HTMLDivElement
- div
- any
- CharacterRelationshipsProps
- string

### Component Relationships
- Used by CharacterAnalysisPanel
- Used by CharacterRelationships

---

## CharacterTimeline

### Props
- interactions: Interaction[];
- characters: Character[];
- width?: number;
- height?: number;
- onInteractionClick?: (interaction: Interaction) => void;
- selectedTypes?: string[];
- timeRange?: TimeRange;
- showGroups?: boolean;

### Hooks Usage
#### React Hooks
- useEffect(

### JSX Elements
- HTMLDivElement
- br
- CharacterTimelineProps
- SVGSVGElement
- p
- div
- svg
- Interaction
- strong

### Component Relationships
- Used by AnalysisController
- Used by CharacterTimeline

---

## TRAIT_TYPES

### Props
- character: Character;
- onClose?: () => void;

### Hooks Usage
#### React Hooks
- useCharacterDetection(
- useState(

### JSX Elements
- button
- p
- div
- h4
- label
- input
- select
- span
- h3
- CharacterTraitEditorProps
- string
- form
- option

---

## CognitiveAnalysis

### Props
- initialMetrics: CognitiveMetric[];
- onMetricUpdate: (metricId: string, value: number) => void;
- updateThreshold?: number;
- batchSize?: number;

### Hooks Usage
#### React Hooks
- useEffect(
- useCallback(

### JSX Elements
- span
- div
- AnalysisState
- h3

---

## CognitiveMetrics

### Props
- metrics: CognitiveMetricsType;
- className?: string;

### Hooks Usage
### JSX Elements
- p
- span
- div
- h3

---

## ConnectionsPanel

### Hooks Usage
### JSX Elements
- div
- h3
- h4

---

## DomainAnalysis

### Props
- initialMetrics: DomainMetric[];
- onMetricUpdate: (metricId: string, value: number, confidence: number) => void;
- updateThreshold?: number;
- confidenceThreshold?: number;
- batchSize?: number;

### Hooks Usage
#### React Hooks
- useEffect(
- useCallback(

### JSX Elements
- span
- div
- AnalysisState
- h3

### Component Relationships
- Used by DomainAnalysisContainer
- Used by DomainAnalysisContent
- Used by DomainAnalysisHeader
- Used by DomainAnalysisToolbar
- Used by DomainAnalysisView

---

## DomainAnalysisContainer

### Props
- domain: Domain;
- relatedDomains: Domain[];
- historicalMetrics: Domain['metrics'][];
- onRefresh: () => void;
- onExport: () => void;
- isLoading?: boolean;

### Hooks Usage
#### React Hooks
- useState(
- useCallback(

### JSX Elements
- DomainRelationshipGraph
- DomainType
- DomainMetricsChart
- div
- DomainAnalysisToolbar
- DomainAnalysisHeader
- DomainMetricsCard
- string

---

## TabPanel

### Props
- children?: React.ReactNode;
- index: number;
- value: number;

### Hooks Usage
#### React Hooks
- useState(

### JSX Elements
- DomainAnalysisContentProps
- TabPanel
- Card
- DomainOverview
- Grid
- div
- BeliefMetrics
- DomainPatternList
- Tabs
- Box
- Tab

### Component Relationships
- Used by AnalysisDashboard
- Used by DomainAnalysisContent

---

## DomainAnalysisHeader

### Props
- domain: Domain;
- onRefresh: () => void;
- isLoading?: boolean;

### Hooks Usage
### JSX Elements
- DomainAnalysisHeaderProps
- h1
- button
- p
- div

### Component Relationships
- Used by DomainAnalysisContainer
- Used by DomainAnalysisHeader

---

## DomainAnalysisToolbar

### Props
- onTypeFilter: (types: DomainType[]) => void;
- onMetricFilter: (metric: string, min: number, max: number) => void;
- onSearch: (query: string) => void;
- onExport: () => void;
- selectedTypes: DomainType[];
- isLoading?: boolean;

### Hooks Usage
### JSX Elements
- DomainAnalysisToolbarProps
- button
- div
- input
- label
- span
- HTMLInputElement

### Component Relationships
- Used by DomainAnalysisContainer
- Used by DomainAnalysisToolbar

---

## DomainAnalysisView

### Props
- domains: DomainNode[];
- patterns: DomainPattern[];
- metrics: DomainMetrics;

### Hooks Usage
#### React Hooks
- useCallback(

### JSX Elements
- PatternList
- div
- MetricsDisplay
- DomainMap
- span
- string
- h2
- DomainRelationships
- DomainAnalysisViewProps

### Component Relationships
- Used by DomainAnalysisView

---

## DomainMetricsChart

### Props
- metrics: DomainMetrics[];
- timeRange: 'day' | 'week' | 'month' | 'year';
- height?: number;

### Hooks Usage
### JSX Elements
- div
- Line

### Component Relationships
- Used by DomainAnalysisContainer

---

## DomainPatternList

### Props
- positivePatterns: Pattern[];
- negativePatterns: Pattern[];
- className?: string;

### Hooks Usage
### JSX Elements
- DomainPatternListProps
- ListItemIcon
- Typography
- List
- CheckCircleIcon
- WarningIcon
- Box
- ListItem
- ListItemText

### Component Relationships
- Used by DomainAnalysisContent
- Used by DomainPatternList

---

## DomainRelationshipGraph

### Props
- domain: Domain;
- relatedDomains: Domain[];
- onNodeClick?: (domain: Domain) => void;
- width?: number;
- height?: number;

### Hooks Usage
#### React Hooks
- useEffect(

### JSX Elements
- div
- ForceGraph2D
- DomainRelationshipGraphProps
- any

### Component Relationships
- Used by DomainAnalysisContainer
- Used by DomainRelationshipGraph

---

## called

### Purpose
Callback function called when analysis is complete

### Props
- /** Callback function called when analysis is complete */
- onAnalysisComplete?: (result: AnalysisResult) => void;
- /** Callback function called when an error occurs */
- onError?: (error: Error) => void;
- /** Optional className for styling */
- className?: string;

### Hooks Usage
#### React Hooks
- useSelector(
- useEffect(

### JSX Elements
- LoadingSpinner
- ul
- li
- DramaticaAnalysisProps
- section
- p
- div
- h4
- AppDispatch
- ErrorMessage
- Section
- span
- SectionProps
- ListSectionProps
- ListSection
- h2
- HeadingTag

---

## ErrorBoundary

### Hooks Usage
### JSX Elements
- button
- div
- summary
- pre
- Props
- h2
- details

### Component Relationships
- Used by BeliefSystemAnalysisView
- Used by ProjectAnalysis
- Used by ThemeEvolution

---

## FeedbackPanel

### Hooks Usage
### JSX Elements
- Card
- CardHeader
- CardContent
- FeedbackPanelProps
- Typography
- List
- ListItem
- ListItemText

### Component Relationships
- Used by FeedbackPanel

---

## ForceDirectedGraph

### Props
- nodes: Node[];
- links: Link[];
- width?: number;
- height?: number;
- onNodeClick?: (node: Node) => void;

### Hooks Usage
#### React Hooks
- useEffect(

### JSX Elements
- HTMLDivElement
- SVGGElement
- br
- svg
- SVGSVGElement
- div
- strong
- ForceDirectedGraphProps
- Node

### Component Relationships
- Used by ForceDirectedGraph

---

## HarryPotterAnalysis

### Hooks Usage
### JSX Elements
- ul
- li
- NovoListItem
- div
- NovoIcon
- span
- NovoText
- NovoCard
- NovoList

---

## ImpactAnalysis

### Props
- initialMetrics: ImpactMetric[];
- onMetricUpdate: (metricId: string, value: number, severity: number, likelihood: number) => void;
- updateThreshold?: number;
- severityThreshold?: number;
- likelihoodThreshold?: number;
- batchSize?: number;

### Hooks Usage
#### React Hooks
- useEffect(
- useCallback(

### JSX Elements
- span
- div
- AnalysisState
- h3

---

## index

### Hooks Usage
---

## MetricsDisplay

### Props
- domainMetrics: DomainMetrics;
- cognitiveMetrics: CognitiveMetrics;
- className?: string;

### Hooks Usage
### JSX Elements
- p
- div
- h4
- MetricRow
- span
- h3

### Component Relationships
- Used by BeliefSystemAnalysisView
- Used by DomainAnalysisView

---

## NarrativeAnalysis

### Props
- text: string;
- onClose?: () => void;

### Hooks Usage
#### React Hooks
- useNarrativeAnalysis(
- useEffect(

### JSX Elements
- ul
- li
- button
- section
- p
- div
- h4
- h5
- StoryPoint
- Theme
- NarrativeAnalysisProps
- ConsistencyIssue
- span
- h3
- CharacterJourney
- h2
- Throughline

### Component Relationships
- Used by NarrativeAnalysis
- Used by ProjectAnalysis

---

## NarrativeNode

### Props
- data: StoryPoint;
- isSelected?: boolean;
- onClick?: () => void;

### Hooks Usage
### JSX Elements
- ul
- li
- p
- div
- h4
- NarrativeNodeProps
- span

### Component Relationships
- Used by NarrativeNode

---

## OverviewPanel

### Hooks Usage
### JSX Elements
- div
- h3

---

## PacingVisualization

### Props
- analysis: PacingAnalysis;
- width?: number;
- height?: number;

### Hooks Usage
#### React Hooks
- useEffect(

### JSX Elements
- HTMLDivElement
- br
- svg
- SVGSVGElement
- PacingVisualizationProps
- div
- typeof
- strong
- string

### Component Relationships
- Used by PacingVisualization

---

## PartialResults

### Props
- type: AnalysisType;
- results: AnalysisResult;
- progress: AnalysisProgress;
- onCancel?: () => void;
- className?: string;

### Hooks Usage
### JSX Elements
- Card
- Stack
- Chip
- Typography
- PartialResultsProps
- Box

### Component Relationships
- Used by PartialResults

---

## PerformanceMetrics

### Props
- refreshInterval?: number; // milliseconds

### Hooks Usage
#### React Hooks
- useEffect(

### JSX Elements
- PerformanceReport
- ul
- br
- li
- div
- h4
- span
- h3
- string
- h2

---

## PlotPoints

### Props
- points: string[];

### Hooks Usage
### JSX Elements
- p
- number
- div
- span
- PlotPointsProps
- h3
- strong

### Component Relationships
- Used by PlotPoints

---

## PlotProgressionTracker

### Props
- milestones: Milestone[];
- phases: StoryPhase[];
- width?: number;
- height?: number;
- onMilestoneClick?: (milestone: Milestone) => void;
- onPhaseClick?: (phase: StoryPhase) => void;
- selectedMilestoneId?: string;
- selectedPhaseId?: string;
- showImpact?: boolean;

### Hooks Usage
#### React Hooks
- useEffect(

### JSX Elements
- HTMLDivElement
- br
- svg
- SVGSVGElement
- div
- d3
- typeof
- Milestone
- strong
- PlotProgressionTrackerProps

### Component Relationships
- Used by PlotProgressionTracker

---

## PlotStructure

### Hooks Usage
### JSX Elements
- p
- div
- h4
- h3
- h2
- Act

---

## ProcessGraph

### Props
- nodes: Node[];
- edges: Edge[];
- selectedNodeId?: string | null;
- onNodeSelect?: (nodeId: string) => void;
- className?: string;

### Hooks Usage
#### React Hooks
- useEffect(

### JSX Elements
- SVGSVGElement
- div
- h3
- svg

---

## ProgressIndicator

### Hooks Usage
#### React Hooks
- useRecoilValue(

### JSX Elements
- LoadingStates
- Paper
- LinearProgress
- Typography
- Tooltip
- Box

---

## ProgressVisuals

### Props
- metrics: ProgressMetrics;
- sections: ProgressSection[];
- onSectionClick?: (sectionId: string) => void;
- animate?: boolean;

### Hooks Usage
#### React Hooks
- useEffect(

### JSX Elements
- HTMLDivElement
- div
- ProgressVisualsProps
- span
- style

### Component Relationships
- Used by ProgressVisuals

---

## ProjectAnalysis

### Props
- config: ProjectConfig;
- content: string;
- onAnalysisComplete?: (result: AnalysisResult) => void;
- onError?: (error: Error) => void;

### Hooks Usage
#### React Hooks
- useMemo(
- useState(
- useEffect(
- useProjectAnalysis(

### JSX Elements
- ErrorBoundary
- Suspense
- StyleAnalysis
- CharacterAnalysis
- NarrativeAnalysis
- Card
- ProjectAnalysisProps
- p
- div
- LiteraryDevicesAnalysis
- ThemeAnalysis
- Tabs
- CircularProgress
- Tab

### Component Relationships
- Used by ProjectAnalysis

---

## ReadabilityMetrics

### Props
- fleschKincaid: number;
- gunningFog: number;

### Hooks Usage
### JSX Elements
- p
- ReadabilityMetricsProps
- div
- span
- h3

### Component Relationships
- Used by ReadabilityMetrics

---

## RealTimeAnalysis

### Props
- documentId: string;
- content: string;
- onAnalysisComplete?: (result: AnalysisResult) => void;

### Hooks Usage
#### React Hooks
- useState(
- useEffect(

### JSX Elements
- div
- AnalysisResult
- RealTimeAnalysisProps
- span
- string

### Component Relationships
- Used by AnalysisDashboard
- Used by RealTimeAnalysis

---

## RelationshipSuggestions

### Props
- relationships: Relationship[];
- characterNames: Record<string, string>;
- onAccept: (relationship: Relationship) => void;
- onReject: (relationship: Relationship) => void;

### Hooks Usage
### JSX Elements
- ul
- li
- button
- svg
- div
- path
- span
- h3
- string

---

## SceneAnalysisPanel

### Hooks Usage
#### React Hooks
- useEditorAnalysis(

### JSX Elements
- AnalysisPanelProps
- p
- div
- h4
- span
- h3

### Component Relationships
- Used by AnalysisDashboard

---

## StoryAnalysis

### Props
- analysis: DramaticaAnalysis;
- onCharacterSelect?: (character: Character) => void;

### Hooks Usage
### JSX Elements
- CharacterNetwork
- Grid
- Paper
- CharacterDetails
- Character
- Typography
- StoryAnalysisProps
- Box

### Component Relationships
- Used by StoryAnalysis

---

## StoryPanel

### Hooks Usage
### JSX Elements
- div
- h3
- h4

---

## StoryPointsPanel

### Hooks Usage
#### React Hooks
- useEditorAnalysis(

### JSX Elements
- AnalysisPanelProps
- p
- div
- h4
- span
- h3

### Component Relationships
- Used by AnalysisDashboard

---

## StoryStructureMap

### Props
- plotPoints: PlotPoint[];
- storyArcs: StoryArc[];
- width?: number;
- height?: number;
- onPlotPointClick?: (point: PlotPoint) => void;
- onArcClick?: (arc: StoryArc) => void;
- selectedArcId?: string;
- selectedPointId?: string;
- showThemes?: boolean;

### Hooks Usage
#### React Hooks
- useEffect(

### JSX Elements
- HTMLDivElement
- br
- svg
- SVGSVGElement
- div
- StoryStructureMapProps
- PlotPoint
- strong

### Component Relationships
- Used by StoryStructureMap

---

## StyleAnalysis

### Hooks Usage
### JSX Elements
- div
- h3

### Component Relationships
- Used by ProjectAnalysis

---

## StyleMetrics

### Props
- sentenceVariety: number;
- vocabularyRichness: number;

### Hooks Usage
### JSX Elements
- StyleMetricsProps
- p
- div
- span
- h3

### Component Relationships
- Used by AnalysisDashboard
- Used by AnalysisPipeline
- Used by StyleMetrics
- Used by StyleMetricsCharts
- Used by StyleMetricsPanel

---

## StyleMetricsCharts

### Props
- metrics: StyleMetrics;

### Hooks Usage
#### React Hooks
- useTheme(

### JSX Elements
- Box
- Line
- StyleMetricsChartsProps

### Component Relationships
- Used by StyleMetricsCharts

---

## MetricItem

### Props
- documentId: string;
- content: string;

### Hooks Usage
#### React Hooks
- useMemo(
- useStyleMetrics(

### JSX Elements
- Grid
- Card
- MetricItemProps
- MetricItem
- LinearProgress
- Typography
- Tooltip
- StyleMetricsPanelProps
- CircularProgress
- Box

### Component Relationships
- Used by StyleMetricsPanel

---

## SymbolismAnalysis

### Props
- data: SymbolismGraph;
- onSymbolClick?: (symbol: string) => void;

### Hooks Usage
### JSX Elements
- div
- SymbolismAnalysisProps
- ForceGraph2D

### Component Relationships
- Used by SymbolismAnalysis

---

## TextAnalysis

### Props
- content: string;
- onAnalyze: () => void;
- onContentChange: (content: string) => void;
- isAnalyzing?: boolean;
- analysisResults?: any;
- onClose?: () => void;

### Hooks Usage
### JSX Elements
- HTMLTextAreaElement
- TextAnalysisProps
- ul
- button
- section
- p
- textarea
- div
- h4
- li
- label
- span
- h3
- h2
- Button

### Component Relationships
- Used by TextAnalysis
- Used by TextAnalysisResults

---

## TextAnalysisResults

### Props
- analysis: AnalysisResult | null;

### Hooks Usage
### JSX Elements
- ul
- TextAnalysisResultsProps
- li
- section
- p
- div
- span
- h3
- h2

### Component Relationships
- Used by TextAnalysisResults

---

## TextMetricsVisualization

### Props
- metrics: StyleMetrics;
- readability: ReadabilityScore;
- width?: number;
- height?: number;

### Hooks Usage
#### React Hooks
- useEffect(

### JSX Elements
- HTMLDivElement
- br
- svg
- SVGSVGElement
- MetricsDataPoint
- div
- void
- strong
- string

---

## ThemeAnalysis

### Props
- themes: ThemeDistribution[];
- onThemeClick?: (theme: string) => void;

### Hooks Usage
### JSX Elements
- div
- ThemeAnalysisProps
- Pie

### Component Relationships
- Used by AnalysisDashboard
- Used by ProjectAnalysis
- Used by ThemeAnalysis
- Used by ThemeAnalysisPanel

---

## ThemeAnalysisPanel

### Props
- documentId: string;
- content: string;

### Hooks Usage
#### React Hooks
- useThemeAnalysis(

### JSX Elements
- Card
- Typography
- ThemeStrengthChart
- ThemeList
- ThemeAnalysisPanelProps
- CircularProgress
- Box

### Component Relationships
- Used by AnalysisDashboard
- Used by ThemeAnalysisPanel

---

## ThemeAnalysisVisualization

### Props
- themes: Theme[];
- width?: number;
- height?: number;
- selectedThemeId?: string;
- onThemeClick?: (theme: Theme) => void;
- onOccurrenceClick?: (theme: Theme, occurrence: ThemeOccurrence) => void;
- showRelationships?: boolean;
- timeRange?: [number, number];

### Hooks Usage
#### React Hooks
- useEffect(

### JSX Elements
- HTMLDivElement
- br
- svg
- SVGSVGElement
- div
- Theme
- strong

---

## THEME_COLORS

### Props
- documentId: string;
- content: string;
- width?: number;
- height?: number;

### Hooks Usage
#### React Hooks
- useMemo(
- useThemeAnalysis(

### JSX Elements
- text
- svg
- p
- circle
- Card
- ThemeEvolutionProps
- Skeleton
- h3
- button
- ThemeChart
- React
- path
- title
- string
- ErrorBoundary
- div
- h4
- g
- line

---

## ThemeList

### Hooks Usage
#### React Hooks
- useMemo(

### JSX Elements
- h4
- div
- span
- ThemeListProps
- h3

### Component Relationships
- Used by AnalysisPipeline
- Used by ThemeAnalysisPanel
- Used by ThemeList

---

## ThemeProgressionChart

### Props
- analysis: ThemeAnalysis;

### Hooks Usage
### JSX Elements
- svg
- p
- div
- circle
- path
- span
- g
- string
- line
- ThemeProgressionChartProps

### Component Relationships
- Used by ThemeProgressionChart

---

## ThemeStrengthChart

### Props
- themes: Theme[];

### Hooks Usage
### JSX Elements
- Box
- ThemeStrengthChartProps
- Line

### Component Relationships
- Used by ThemeAnalysisPanel
- Used by ThemeStrengthChart

---

## ToneVisualization

### Props
- analysis: ToneAnalysis;
- width?: number;
- height?: number;

### Hooks Usage
#### React Hooks
- useEffect(

### JSX Elements
- HTMLDivElement
- br
- svg
- SVGSVGElement
- div
- typeof
- strong
- ToneVisualizationProps

### Component Relationships
- Used by ToneVisualization

---

## TraitAnalysisView

### Props
- character: Character;

### Hooks Usage
#### React Hooks
- useTraitAnalysis(

### JSX Elements
- footer
- header
- Trait
- button
- section
- p
- div
- h4
- span
- h3
- TraitChart
- h2
- TraitAnalysisViewProps
- TraitList
- ProgressionTimeline
- RelationshipNetwork

### Component Relationships
- Used by TraitAnalysisView

---

## TraitList

### Props
- traits: Trait[];

### Hooks Usage
### JSX Elements
- h5
- span
- div
- TraitListProps

### Component Relationships
- Used by TraitAnalysisView
- Used by TraitList

---

## TraitSuggestions

### Props
- traits: string[];
- onAccept: (trait: string) => void;
- onReject: (trait: string) => void;

### Hooks Usage
### JSX Elements
- ul
- li
- button
- svg
- div
- path
- span
- TraitSuggestionsProps
- h3

### Component Relationships
- Used by TraitSuggestions

---

## TrendAnalysis

### Props
- initialMetrics: TrendMetric[];
- onMetricUpdate: (metricId: string, point: TrendPoint) => void;
- volatilityThreshold?: number;
- momentumThreshold?: number;
- correlationThreshold?: number;
- batchSize?: number;

### Hooks Usage
#### React Hooks
- useEffect(
- useCallback(

### JSX Elements
- span
- div
- AnalysisState
- h3

---

## TrendAnalysisView

### Hooks Usage
#### React Hooks
- useCallback(
- useEffect(
- usePerformanceMonitor(
- useMemo(
- useBeliefSystem(

### JSX Elements
- TrendComparison
- LoadingSpinner
- ErrorDisplay
- p
- div
- h4
- TrendChart
- VirtualizedList
- select
- span
- TrendSort
- h3
- TrendFilter
- string
- h2
- option
- TrendMetrics

---

## getTrendIcon

### Props
- trends: TrendData[];
- onTrendClick?: (trendId: string) => void;

### Hooks Usage
### JSX Elements
- span
- div
- TrendIndicatorsProps
- style

---

## types

### Props
- text: string;
- analysisResult: AnalysisResult;

### Hooks Usage
---

## UserGuide

### Hooks Usage
#### React Hooks
- useRecoilValue(

### JSX Elements
- AccordionDetails
- Paper
- Accordion
- Info
- Help
- Lightbulb
- Typography
- Tooltip
- ListItemIcon
- Warning
- AccordionSummary
- List
- Box
- ListItem
- ListItemText

---

