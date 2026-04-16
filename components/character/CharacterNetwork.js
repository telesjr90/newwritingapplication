"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CharacterNetwork = void 0;
const react_1 = require("react");
const cytoscape_1 = __importDefault(require("cytoscape"));
const lucide_react_1 = require("lucide-react");
require("./CharacterNetwork.css"); // Import the CSS file for styles
const NODE_COLORS = {
    major: '#4f46e5',
    minor: '#7c3aed',
    background: '#9ca3af'
};
class CharacterNetwork extends react_1.Component {
    constructor(props) {
        super(props);
        this.containerRef = (0, react_1.createRef)();
        this.miniMapRef = (0, react_1.createRef)();
        this.cy = null;
        this.undo = () => {
            if (this.state.historyIndex > 0) {
                const previousElements = this.state.history[this.state.historyIndex - 1];
                this.cy?.json({ elements: previousElements });
                this.setState(prevState => ({
                    historyIndex: prevState.historyIndex - 1
                }));
            }
        };
        this.redo = () => {
            if (this.state.historyIndex < this.state.history.length - 1) {
                const nextElements = this.state.history[this.state.historyIndex + 1];
                this.cy?.json({ elements: nextElements });
                this.setState(prevState => ({
                    historyIndex: prevState.historyIndex + 1
                }));
            }
        };
        this.handleZoomIn = () => {
            this.cy?.zoom(this.cy.zoom() * 1.2);
        };
        this.handleZoomOut = () => {
            this.cy?.zoom(this.cy.zoom() / 1.2);
        };
        this.handleFitView = () => {
            this.cy?.fit();
        };
        this.handleResetLayout = () => {
            this.cy?.layout({
                name: 'cose',
                animate: true,
                animationDuration: 500,
                nodeDimensionsIncludeLabels: true
            }).run();
        };
        this.handleSearchChange = (event) => {
            this.setState({ searchTerm: event.target.value }, () => {
                this.updateCytoscape();
            });
        };
        this.state = {
            selectedNode: null,
            zoom: 1,
            searchTerm: '',
            groupBy: 'type',
            history: [],
            historyIndex: -1,
            graphData: {}
        };
    }
    componentDidMount() {
        this.initializeCytoscape();
    }
    componentDidUpdate(prevProps) {
        if (prevProps.characters !== this.props.characters) {
            this.updateCytoscape();
        }
    }
    componentWillUnmount() {
        if (this.cy) {
            this.cy.destroy();
            this.cy = null;
        }
    }
    initializeCytoscape() {
        if (!this.containerRef.current)
            return;
        this.cy = (0, cytoscape_1.default)({
            container: this.containerRef.current,
            elements: this.getElements(),
            style: this.getStyles(),
            layout: {
                name: 'cose',
                padding: 50,
                animate: true,
                animationDuration: 500,
                nodeDimensionsIncludeLabels: true,
                randomize: true,
                componentSpacing: 100,
                nodeRepulsion: 8000,
                idealEdgeLength: 150
            },
            minZoom: 0.2,
            maxZoom: 3,
            wheelSensitivity: 0.2
        });
        this.setupEventHandlers();
        this.updateMiniMap();
        this.saveHistory(); // Save initial state to history
    }
    setupEventHandlers() {
        if (!this.cy)
            return;
        this.cy.on('tap', 'node', (event) => {
            const node = event.target;
            this.handleNodeSelect(node);
        });
        this.cy.on('mouseover', 'node', (event) => {
            const node = event.target;
            this.showTooltip(node);
        });
        this.cy.on('mouseout', 'node', () => {
            this.hideTooltip();
        });
        this.cy.on('zoom pan', () => {
            this.setState({ zoom: this.cy?.zoom() || 1 });
            this.updateMiniMap();
        });
    }
    saveHistory() {
        const currentElements = this.cy?.json().elements;
        const newHistory = [...this.state.history.slice(0, this.state.historyIndex + 1), currentElements];
        this.setState({
            history: newHistory,
            historyIndex: newHistory.length - 1
        });
    }
    updateMiniMap() {
        if (!this.cy || !this.miniMapRef.current)
            return;
        const miniMap = (0, cytoscape_1.default)({
            container: this.miniMapRef.current,
            elements: this.getElements(),
            style: [
                {
                    selector: 'node',
                    style: {
                        'label': 'data(label)',
                        'background-color': 'data(color)',
                        'width': 'data(size)',
                        'height': 'data(size)',
                        'opacity': 0.5
                    }
                },
                {
                    selector: 'edge',
                    style: {
                        'line-color': 'data(color)',
                        'width': 'data(strength)',
                        'opacity': 0.5
                    }
                }
            ],
            layout: {
                name: 'cose',
                padding: 50,
                animate: false
            },
            zoom: this.cy.zoom() * 0.1,
            pan: { x: this.cy.pan().x * 0.1, y: this.cy.pan().y * 0.1 }
        });
        miniMap.on('tap', 'node', (event) => {
            const node = event.target;
            this.handleNodeSelect(node);
        });
    }
    showTooltip(node) {
        const tooltip = document.createElement('div');
        tooltip.className = 'tooltip';
        tooltip.innerHTML = `
      <strong>${node.data('label')}</strong><br>
      Type: ${node.data('type')}<br>
      Relationships: ${this.getRelationships(node.id())}
    `;
        document.body.appendChild(tooltip);
        const { x, y } = node.renderedPosition();
        tooltip.style.left = `${x + 10}px`;
        tooltip.style.top = `${y + 10}px`;
    }
    hideTooltip() {
        const tooltip = document.querySelector('.tooltip');
        if (tooltip) {
            tooltip.remove();
        }
    }
    getRelationships(characterId) {
        const character = this.props.characters.find(char => char.id === characterId);
        return character ? character.relationships.map(rel => rel.type).join(', ') : '';
    }
    handleNodeSelect(node) {
        const characterId = node.id();
        this.setState({ selectedNode: characterId });
        this.props.onNodeSelect?.(characterId);
    }
    getElements() {
        const filteredCharacters = this.props.characters.filter(char => char.name.toLowerCase().includes(this.state.searchTerm.toLowerCase()));
        const nodes = filteredCharacters.map(char => ({
            data: {
                id: char.id,
                label: char.name,
                type: char.type,
                color: NODE_COLORS[char.type],
                size: char.type === 'major' ? 40 : char.type === 'minor' ? 30 : 20
            }
        }));
        const edges = filteredCharacters.flatMap(char => char.relationships.map(rel => ({
            data: {
                id: `${char.id}-${rel.targetId}`,
                source: char.id,
                target: rel.targetId,
                label: rel.type,
                strength: rel.strength * 2,
                color: `rgba(148, 163, 184, ${rel.strength / 5})`
            }
        })));
        return [...nodes, ...edges];
    }
    getStyles() {
        return [
            {
                selector: 'node',
                style: {
                    'label': 'data(label)',
                    'width': 'data(size)',
                    'height': 'data(size)',
                    'background-color': 'data(color)',
                    'color': '#ffffff',
                    'font-size': '12px',
                    'text-valign': 'center',
                    'text-halign': 'center',
                    'text-outline-width': 2,
                    'text-outline-color': 'data(color)',
                    'border-width': 2,
                    'border-color': '#ffffff',
                    'transition-property': 'background-color, border-color, border-width',
                    'transition-duration': '0.2s',
                    'transition-timing-function': 'ease-in-out'
                }
            },
            {
                selector: 'edge',
                style: {
                    'width': 'data(strength)',
                    'line-color': 'data(color)',
                    'target-arrow-color': 'data(color)',
                    'source-arrow-color': 'data(color)',
                    'label': 'data(label)',
                    'font-size': '10px',
                    'text-rotation': 'autorotate',
                    'text-margin-y': -10,
                    'curve-style': 'bezier',
                    'target-arrow-shape': 'triangle',
                    'opacity': 0.7,
                    'transition-property': 'opacity, width',
                    'transition-duration': '0.2s',
                    'transition-timing-function': 'ease-in-out'
                }
            },
            {
                selector: ':selected',
                style: {
                    'border-width': 4,
                    'border-color': '#3b82f6',
                    'opacity': 1
                }
            },
            {
                selector: '.highlighted',
                style: {
                    'opacity': 1,
                    'z-index': 999
                }
            },
            {
                selector: '.faded',
                style: {
                    'opacity': 0.3
                }
            }
        ];
    }
    updateNetwork() {
        // Add relationship strength analysis
        const relationships = this.analyzeRelationshipStrength(this.props.characters);
        // Add dramatica archetype detection
        const archetypes = this.detectArchetypes(this.props.characters);
        this.setState({
            graphData: this.generateGraphData(relationships, archetypes)
        });
    }
    render() {
        return (<div className="bg-white p-6 rounded-lg shadow-md">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-semibold">Character Relationships</h3>
          <input type="text" placeholder="Search characters..." value={this.state.searchTerm} onChange={this.handleSearchChange} className="border rounded p-2"/>
          <div className="flex gap-2">
            <button onClick={this.handleZoomIn} className="p-2 hover:bg-gray-100 rounded-full" title="Zoom In">
              <lucide_react_1.ZoomIn className="h-5 w-5 text-gray-600"/>
            </button>
            <button onClick={this.handleZoomOut} className="p-2 hover:bg-gray-100 rounded-full" title="Zoom Out">
              <lucide_react_1.ZoomOut className="h-5 w-5 text-gray-600"/>
            </button>
            <button onClick={this.handleFitView} className="p-2 hover:bg-gray-100 rounded-full" title="Fit View">
              <lucide_react_1.Maximize2 className="h-5 w-5 text-gray-600"/>
            </button>
            <button onClick={this.handleResetLayout} className="p-2 hover:bg-gray-100 rounded-full" title="Reset Layout">
              <lucide_react_1.RefreshCw className="h-5 w-5 text-gray-600"/>
            </button>
            <button onClick={this.undo} className="p-2 hover:bg-gray-100 rounded-full" title="Undo">
              <lucide_react_1.ArrowLeft className="h-5 w-5 text-gray-600"/>
            </button>
            <button onClick={this.redo} className="p-2 hover:bg-gray-100 rounded-full" title="Redo">
              <lucide_react_1.ArrowRight className="h-5 w-5 text-gray-600"/>
            </button>
          </div>
        </div>
        <div ref={this.containerRef} className="h-96 border border-gray-200 rounded-lg" data-testid="character-network"/>
      </div>);
    }
}
exports.CharacterNetwork = CharacterNetwork;
