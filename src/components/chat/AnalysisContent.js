"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importStar(require("react"));
const lucide_react_1 = require("lucide-react");
const framer_motion_1 = require("framer-motion");
const react_2 = require("@use-gesture/react");
const CharacterRelationships_1 = require("./CharacterRelationships");
const RelationshipDetails_1 = require("./RelationshipDetails");
const diff_1 = require("diff");
const react_chartjs_2_1 = require("react-chartjs-2");
const react_force_graph_1 = require("react-force-graph");
const line_1 = require("@nivo/line");
const heatmap_1 = require("@nivo/heatmap");
const react_error_boundary_1 = require("react-error-boundary");
const Progress_1 = require("./ui/Progress");
const CollapsibleSection = ({ title, children, defaultOpen = false }) => {
    const [isOpen, setIsOpen] = (0, react_1.useState)(defaultOpen);
    return (<div className="mb-3">
            <framer_motion_1.motion.button onClick={() => setIsOpen(!isOpen)} className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-gray-900 w-full" whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
                <framer_motion_1.motion.div initial={false} animate={{ rotate: isOpen ? 90 : 0 }} transition={{ duration: 0.2 }}>
                    <lucide_react_1.ChevronRightIcon className="h-4 w-4"/>
                </framer_motion_1.motion.div>
                {title}
            </framer_motion_1.motion.button>
            
            <framer_motion_1.AnimatePresence initial={false}>
                {isOpen && (<framer_motion_1.motion.div initial={{ height: 0, opacity: 0 }} animate={{
                height: 'auto',
                opacity: 1,
                transition: {
                    height: {
                        duration: 0.3,
                        ease: 'easeOut'
                    },
                    opacity: {
                        duration: 0.2,
                        delay: 0.1
                    }
                }
            }} exit={{
                height: 0,
                opacity: 0,
                transition: {
                    height: {
                        duration: 0.3,
                        ease: 'easeIn'
                    },
                    opacity: {
                        duration: 0.2
                    }
                }
            }} className="overflow-hidden">
                        <div className="mt-2 pl-6">
                            {children}
                        </div>
                    </framer_motion_1.motion.div>)}
            </framer_motion_1.AnimatePresence>
        </div>);
};
// Add animations to list items
const ListItem = framer_motion_1.motion.li;
const PlotPointDetail = ({ plotPoint, onClose, onUpdate }) => {
    const [isEditing, setIsEditing] = (0, react_1.useState)(false);
    const [editedPoint, setEditedPoint] = (0, react_1.useState)(plotPoint);
    const [selectedCharacter, setSelectedCharacter] = (0, react_1.useState)('');
    const [versions, setVersions] = (0, react_1.useState)([]);
    const [errors, setErrors] = (0, react_1.useState)({});
    const [showHistory, setShowHistory] = (0, react_1.useState)(false);
    const [commandHistory, setCommandHistory] = (0, react_1.useState)([]);
    const [currentCommandIndex, setCurrentCommandIndex] = (0, react_1.useState)(-1);
    const [showCommandHistory, setShowCommandHistory] = (0, react_1.useState)(false);
    const [conflicts, setConflicts] = (0, react_1.useState)([]);
    const [showConflicts, setShowConflicts] = (0, react_1.useState)(false);
    const [previewMode, setPreviewMode] = (0, react_1.useState)('current');
    const [conflictStats, setConflictStats] = (0, react_1.useState)({
        totalConflicts: 0,
        resolvedConflicts: 0,
        autoResolved: 0,
        manuallyResolved: 0,
        resolutionTime: 0
    });
    const [textMetrics, setTextMetrics] = (0, react_1.useState)(null);
    const [resolutionStrategies, setResolutionStrategies] = (0, react_1.useState)([]);
    const [mlSuggestions, setMlSuggestions] = (0, react_1.useState)([]);
    const [dramaticaAnalysis, setDramaticaAnalysis] = (0, react_1.useState)(null);
    const [thematicArguments, setThematicArguments] = (0, react_1.useState)([]);
    const [throughlineDetails, setThroughlineDetails] = (0, react_1.useState)({});
    const [storyEngineMetrics, setStoryEngineMetrics] = (0, react_1.useState)(null);
    const [progressionMetrics, setProgressionMetrics] = (0, react_1.useState)(null);
    const [comparativeAnalysis, setComparativeAnalysis] = (0, react_1.useState)(null);
    const progressValue = (0, framer_motion_1.useMotionValue)(0);
    const scale = (0, framer_motion_1.useTransform)(progressValue, [0, 100], [0, 1]);
    const [aiSuggestions, setAiSuggestions] = (0, react_1.useState)([]);
    const [suggestionFeedback, setSuggestionFeedback] = (0, react_1.useState)({});
    const [learningMetrics, setLearningMetrics] = (0, react_1.useState)({
        suggestionPerformance: {},
        userBehavior: {
            preferredCategories: [],
            modificationPatterns: [],
            interactionTiming: {
                viewTime: [],
                decisionTime: []
            }
        },
        adaptiveThresholds: {
            confidence: 0.7,
            complexity: 0.5,
            relevance: 0.8
        }
    });
    const [isLoading, setIsLoading] = (0, react_1.useState)(false);
    const [exportFormat, setExportFormat] = (0, react_1.useState)('json');
    const [exportProgress, setExportProgress] = (0, react_1.useState)({
        status: 'idle',
        progress: 0,
        step: ''
    });
    const [exportOptions, setExportOptions] = (0, react_1.useState)({
        format: 'json',
        includeMetrics: true,
        includeSuggestions: true,
        includeHistory: true
    });
    const [relationshipFilters, setRelationshipFilters] = (0, react_1.useState)({
        type: [],
        strength: [0, 1],
        timeframe: [],
        conflict: false
    });
    const [relationshipSuggestions, setRelationshipSuggestions] = (0, react_1.useState)([]);
    const [relationshipConflicts, setRelationshipConflicts] = (0, react_1.useState)([]);
    const bind = (0, react_2.useGesture)({
        onDrag: ({ movement: [x], direction: [dx] }) => {
            if (Math.abs(x) > 100) {
                if (dx > 0) {
                    handleNext();
                }
                else {
                    handlePrevious();
                }
            }
        }
    });
    const executeCommand = (command) => {
        const timestampedCommand = {
            ...command,
            timestamp: Date.now()
        };
        command.execute();
        const newHistory = commandHistory.slice(0, currentCommandIndex + 1);
        setCommandHistory([...newHistory, timestampedCommand]);
        setCurrentCommandIndex(currentCommandIndex + 1);
    };
    const undo = () => {
        if (currentCommandIndex >= 0) {
            commandHistory[currentCommandIndex].undo();
            setCurrentCommandIndex(currentCommandIndex - 1);
        }
    };
    const redo = () => {
        if (currentCommandIndex < commandHistory.length - 1) {
            commandHistory[currentCommandIndex + 1].execute();
            setCurrentCommandIndex(currentCommandIndex + 1);
        }
    };
    const createUpdateCommand = (field, value, oldValue) => ({
        execute: () => setEditedPoint(prev => ({ ...prev, [field]: value })),
        undo: () => setEditedPoint(prev => ({ ...prev, [field]: oldValue })),
        description: `Update ${field}`,
        field,
        oldValue,
        newValue: value
    });
    const handleFieldUpdate = (field, value) => {
        const command = createUpdateCommand(field, value, editedPoint[field]);
        executeCommand(command);
    };
    const handleAddConnection = () => {
        if (!selectedCharacter)
            return;
        const newConnection = {
            characterId: selectedCharacter,
            description: '',
            impact: 0
        };
        const command = {
            execute: () => {
                setEditedPoint(prev => ({
                    ...prev,
                    characterConnections: [...(prev.characterConnections || []), newConnection]
                }));
                setSelectedCharacter('');
            },
            undo: () => {
                setEditedPoint(prev => ({
                    ...prev,
                    characterConnections: prev.characterConnections?.filter(conn => conn.characterId !== selectedCharacter)
                }));
            },
            description: 'Add character connection'
        };
        executeCommand(command);
    };
    const handleUpdateConnection = (characterId, updates) => {
        const oldConnection = editedPoint.characterConnections?.find(conn => conn.characterId === characterId);
        if (!oldConnection)
            return;
        const command = {
            execute: () => {
                setEditedPoint(prev => ({
                    ...prev,
                    characterConnections: prev.characterConnections?.map(conn => conn.characterId === characterId ? { ...conn, ...updates } : conn)
                }));
            },
            undo: () => {
                setEditedPoint(prev => ({
                    ...prev,
                    characterConnections: prev.characterConnections?.map(conn => conn.characterId === characterId ? oldConnection : conn)
                }));
            },
            description: 'Update character connection'
        };
        executeCommand(command);
    };
    (0, react_1.useEffect)(() => {
        // Add current state to version history when entering edit mode
        if (isEditing) {
            setVersions(prev => [{
                    timestamp: Date.now(),
                    description: editedPoint.description,
                    importance: editedPoint.importance,
                    characterConnections: editedPoint.characterConnections || []
                }, ...prev]);
        }
    }, [isEditing]);
    const validatePoint = () => {
        const newErrors = {};
        if (!editedPoint.description.trim()) {
            newErrors.description = 'Description is required';
        }
        if (editedPoint.importance < 0 || editedPoint.importance > 1) {
            newErrors.importance = 'Importance must be between 0 and 1';
        }
        editedPoint.characterConnections?.forEach((conn, index) => {
            if (!conn.description.trim()) {
                newErrors[`connection-${index}`] = 'Connection description is required';
            }
        });
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };
    const handleSave = () => {
        if (!validatePoint())
            return;
        onUpdate?.(editedPoint);
        setIsEditing(false);
    };
    const restoreVersion = (version) => {
        setEditedPoint(prev => ({
            ...prev,
            description: version.description,
            importance: version.importance,
            characterConnections: version.characterConnections
        }));
        setShowHistory(false);
    };
    const CommandHistoryView = () => (<div className="space-y-4">
            <div className="flex justify-between items-center">
                <h4 className="font-medium text-sm">Command History</h4>
                <button onClick={() => setShowCommandHistory(false)} className="p-1 hover:bg-gray-100 rounded-full">
                    <lucide_react_1.XIcon className="h-4 w-4"/>
                </button>
            </div>
            <ul className="space-y-2 max-h-60 overflow-y-auto">
                {commandHistory.map((command, index) => (<li key={command.timestamp} className={`p-2 rounded-md text-sm ${index === currentCommandIndex ? 'bg-blue-50 border border-blue-200' : 'hover:bg-gray-50'}`}>
                        <div className="flex justify-between items-start">
                            <div>
                                <div className="font-medium">{command.description}</div>
                                {command.field && (<div className="text-xs text-gray-500 mt-1">
                                        {command.field}: {String(command.oldValue)} → {String(command.newValue)}
                                    </div>)}
                            </div>
                            <div className="text-xs text-gray-500 flex items-center gap-1">
                                <lucide_react_1.ClockIcon className="h-3 w-3"/>
                                {new Date(command.timestamp).toLocaleTimeString()}
                            </div>
                        </div>
                    </li>))}
            </ul>
            <div className="flex justify-between text-xs text-gray-500">
                <span>Total Commands: {commandHistory.length}</span>
                <span>Current Position: {currentCommandIndex + 1}</span>
            </div>
        </div>);
    const detectConflicts = (currentVersion, incomingVersion, baseVersion) => {
        const newConflicts = [];
        // Helper function to analyze text differences
        const analyzeTextDiff = (current, incoming, base) => {
            const differences = (0, diff_1.diffWords)(current, incoming);
            const commonWords = differences.filter(d => !d.added && !d.removed).length;
            const totalWords = differences.length;
            return commonWords / totalWords;
        };
        // Check description with semantic analysis
        if (currentVersion.description !== incomingVersion.description) {
            const similarity = analyzeTextDiff(currentVersion.description, incomingVersion.description, baseVersion?.description);
            const suggestions = [];
            if (similarity > 0.7) {
                // High similarity - suggest merged version
                suggestions.push({
                    field: 'description',
                    suggestedValue: generateMergedText(currentVersion.description, incomingVersion.description, baseVersion?.description),
                    confidence: similarity,
                    reason: 'High text similarity - merged version suggested'
                });
            }
            else {
                // Low similarity - suggest based on length and complexity
                const currentComplexity = analyzeTextComplexity(currentVersion.description);
                const incomingComplexity = analyzeTextComplexity(incomingVersion.description);
                suggestions.push({
                    field: 'description',
                    suggestedValue: currentComplexity > incomingComplexity ?
                        currentVersion.description : incomingVersion.description,
                    confidence: 0.6,
                    reason: 'Selected version has more detailed content'
                });
            }
            newConflicts.push({
                field: 'description',
                currentValue: currentVersion.description,
                incomingValue: incomingVersion.description,
                baseValue: baseVersion?.description,
                suggestions,
                preview: generatePreview('description', currentVersion, incomingVersion)
            });
        }
        // Check character connections with smart merging
        const currentConnections = currentVersion.characterConnections || [];
        const incomingConnections = incomingVersion.characterConnections || [];
        const baseConnections = baseVersion?.characterConnections || [];
        // Build connection map for efficient lookup
        const connectionMap = new Map();
        [...currentConnections, ...incomingConnections, ...baseConnections].forEach(conn => {
            const entry = connectionMap.get(conn.characterId) || {};
            if (currentConnections.includes(conn))
                entry.current = conn;
            if (incomingConnections.includes(conn))
                entry.incoming = conn;
            if (baseConnections.includes(conn))
                entry.base = conn;
            connectionMap.set(conn.characterId, entry);
        });
        connectionMap.forEach((versions, characterId) => {
            if (versions.current && versions.incoming &&
                (versions.current.description !== versions.incoming.description ||
                    versions.current.impact !== versions.incoming.impact)) {
                const suggestions = [];
                // Smart impact resolution
                if (versions.current.impact !== versions.incoming.impact) {
                    if (versions.base) {
                        // Three-way merge for impact
                        const baseImpact = versions.base.impact;
                        const currentDiff = Math.abs(versions.current.impact - baseImpact);
                        const incomingDiff = Math.abs(versions.incoming.impact - baseImpact);
                        suggestions.push({
                            field: 'impact',
                            suggestedValue: currentDiff < incomingDiff ?
                                versions.current.impact : versions.incoming.impact,
                            confidence: 0.8,
                            reason: 'Closer to base version'
                        });
                    }
                    else {
                        // Suggest average impact if no base version
                        suggestions.push({
                            field: 'impact',
                            suggestedValue: Math.round((versions.current.impact + versions.incoming.impact) / 2),
                            confidence: 0.6,
                            reason: 'Averaged impact values'
                        });
                    }
                }
                newConflicts.push({
                    field: `connection-${characterId}`,
                    currentValue: versions.current,
                    incomingValue: versions.incoming,
                    baseValue: versions.base,
                    suggestions,
                    preview: generateConnectionPreview(versions)
                });
            }
        });
        return newConflicts;
    };
    const analyzeTextComplexity = (text) => {
        const words = text.split(/\s+/);
        const sentences = text.split(/[.!?]+/);
        const uniqueWords = new Set(words.map(w => w.toLowerCase()));
        // Calculate readability using Flesch-Kincaid
        const syllables = words.reduce((acc, word) => acc + countSyllables(word), 0);
        const readability = 206.835 - 1.015 * (words.length / sentences.length)
            - 84.6 * (syllables / words.length);
        // Simple sentiment analysis
        const positiveWords = ['good', 'great', 'happy', 'positive', 'success'];
        const negativeWords = ['bad', 'poor', 'sad', 'negative', 'fail'];
        const sentiment = words.reduce((acc, word) => {
            if (positiveWords.includes(word.toLowerCase()))
                return acc + 1;
            if (negativeWords.includes(word.toLowerCase()))
                return acc - 1;
            return acc;
        }, 0) / words.length;
        return {
            complexity: syllables / words.length,
            readability,
            sentiment,
            uniqueWords: uniqueWords.size,
            avgSentenceLength: words.length / sentences.length
        };
    };
    const countSyllables = (word) => {
        // Basic syllable counting algorithm
        return word.toLowerCase()
            .replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '')
            .match(/[aeiouy]{1,2}/g)?.length ?? 1;
    };
    const calculateReadabilityMetrics = (text) => {
        const words = text.split(/\s+/);
        const sentences = text.split(/[.!?]+/);
        const syllables = words.reduce((acc, word) => acc + countSyllables(word), 0);
        const complexWords = words.filter(word => countSyllables(word) > 2).length;
        const characters = text.replace(/\s/g, '').length;
        const avgSentenceLength = words.length / sentences.length;
        const fleschKincaid = 206.835 - 1.015 * avgSentenceLength - 84.6 * (syllables / words.length);
        const gunningFog = 0.4 * (avgSentenceLength + 100 * (complexWords / words.length));
        const colemanLiau = 5.89 * (characters / words.length) - 0.3 * (sentences.length / words.length * 100) - 15.8;
        const smog = 1.043 * Math.sqrt(complexWords * (30 / sentences.length)) + 3.1291;
        const automatedReadability = 4.71 * (characters / words.length) + 0.5 * avgSentenceLength - 21.43;
        return {
            fleschKincaid,
            gunningFog,
            colemanLiau,
            smog,
            automatedReadability,
            averageGradeLevel: (gunningFog + colemanLiau + smog + automatedReadability) / 4
        };
    };
    const generateEnhancedDiff = (current, incoming) => {
        const differences = (0, diff_1.diffWords)(current, incoming);
        const moves = [];
        // Track word positions
        let currentPos = 0;
        let incomingPos = 0;
        differences.forEach(part => {
            if (!part.added && !part.removed) {
                currentPos += part.value.split(/\s+/).length;
                incomingPos += part.value.split(/\s+/).length;
            }
            else if (part.removed) {
                const words = part.value.split(/\s+/);
                // Look for moved text
                const movedTo = differences.findIndex((p, i) => p.added && p.value === part.value && i > differences.indexOf(part));
                if (movedTo !== -1) {
                    moves.push({
                        from: currentPos,
                        to: incomingPos,
                        text: part.value
                    });
                }
                currentPos += words.length;
            }
            else if (part.added) {
                incomingPos += part.value.split(/\s+/).length;
            }
        });
        return {
            added: differences.filter(d => d.added).map(d => d.value),
            removed: differences.filter(d => d.removed).map(d => d.value),
            unchanged: differences.filter(d => !d.added && !d.removed).map(d => d.value),
            moves
        };
    };
    const generatePreview = (field, current, incoming) => {
        if (typeof current === 'string' && typeof incoming === 'string') {
            const diff = generateEnhancedDiff(current, incoming);
            return (<div className="space-y-4">
                    <div className="text-sm font-medium">Detailed Changes</div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <div className="text-xs text-gray-500 mb-1">Original</div>
                            <div className="p-2 bg-gray-50 rounded text-sm">
                                {current.split(/\s+/).map((word, i) => {
                    const isRemoved = diff.removed.some(r => r.includes(word));
                    const isMoved = diff.moves.some(m => m.text.includes(word));
                    return (<span key={i} className={`inline-block ${isRemoved ? 'bg-red-100 line-through' :
                            isMoved ? 'bg-yellow-100' : ''} mr-1`}>
                                            {word}
                                        </span>);
                })}
                            </div>
                        </div>
                        <div>
                            <div className="text-xs text-gray-500 mb-1">Modified</div>
                            <div className="p-2 bg-gray-50 rounded text-sm">
                                {incoming.split(/\s+/).map((word, i) => {
                    const isAdded = diff.added.some(a => a.includes(word));
                    const isMoved = diff.moves.some(m => m.text.includes(word));
                    return (<span key={i} className={`inline-block ${isAdded ? 'bg-green-100' :
                            isMoved ? 'bg-yellow-100' : ''} mr-1`}>
                                            {word}
                                        </span>);
                })}
                            </div>
                        </div>
                    </div>
                    <div className="flex justify-between text-xs text-gray-500">
                        <span>{diff.added.length} additions</span>
                        <span>{diff.removed.length} removals</span>
                        <span>{diff.moves.length} moves</span>
                    </div>
                    {diff.moves.length > 0 && (<div className="text-xs text-gray-500">
                            <div className="font-medium mb-1">Text Movements:</div>
                            <ul className="space-y-1">
                                {diff.moves.map((move, i) => (<li key={i}>
                                        Moved "{move.text}" from position {move.from} to {move.to}
                                    </li>))}
                            </ul>
                        </div>)}
                </div>);
        }
        return null;
    };
    const generateConnectionPreview = (versions) => {
        if (!versions.current || !versions.incoming)
            return null;
        const descriptionDiff = (0, diff_1.diffWords)(versions.current.description, versions.incoming.description);
        const impactChange = versions.incoming.impact - versions.current.impact;
        const baseImpact = versions.base?.impact;
        return (<div className="space-y-2">
                <div className="text-sm font-medium">Connection Changes</div>
                <div className="p-2 bg-gray-50 rounded">
                    <div className="text-sm">
                        {descriptionDiff.map((part, i) => (<span key={i} className={part.added ? 'bg-green-100' :
                    part.removed ? 'bg-red-100 line-through' :
                        ''}>
                                {part.value}
                            </span>))}
                    </div>
                    <div className="mt-2 flex items-center gap-2">
                        <span className="text-sm">Impact:</span>
                        <div className="flex-1 h-2 bg-gray-200 rounded-full">
                            {baseImpact !== undefined && (<div className="h-full bg-gray-400" style={{ width: `${(baseImpact + 5) * 10}%` }}/>)}
                            <div className="h-full bg-blue-500" style={{
                width: `${(versions.current.impact + 5) * 10}%`,
                transform: `translateY(-100%)`
            }}/>
                            <div className="h-full bg-green-500" style={{
                width: `${(versions.incoming.impact + 5) * 10}%`,
                transform: `translateY(-200%)`
            }}/>
                        </div>
                        <span className="text-xs text-gray-500">
                            {impactChange > 0 ? '+' : ''}{impactChange}
                        </span>
                    </div>
                </div>
            </div>);
    };
    const generateMergedText = (current, incoming, base) => {
        if (!base) {
            const differences = (0, diff_1.diffWords)(current, incoming);
            return differences
                .filter(diff => !diff.removed)
                .map(diff => diff.value)
                .join('');
        }
        // Three-way merge with base version
        const currentDiff = (0, diff_1.diffWords)(base, current);
        const incomingDiff = (0, diff_1.diffWords)(base, incoming);
        let result = base;
        let offset = 0;
        // Apply non-conflicting changes
        currentDiff.forEach(diff => {
            if (diff.added && !incomingDiff.some(d => d.added && d.value === diff.value)) {
                result = result.slice(0, offset) + diff.value + result.slice(offset);
                offset += diff.value.length;
            }
            if (!diff.added && !diff.removed) {
                offset += diff.value.length;
            }
        });
        // Apply incoming changes that don't conflict
        offset = 0;
        incomingDiff.forEach(diff => {
            if (diff.added && !currentDiff.some(d => d.added && d.value === diff.value)) {
                result = result.slice(0, offset) + diff.value + result.slice(offset);
                offset += diff.value.length;
            }
            if (!diff.added && !diff.removed) {
                offset += diff.value.length;
            }
        });
        return result;
    };
    const analyzeTextMetrics = (text) => {
        const words = text.split(/\s+/);
        const sentences = text.split(/[.!?]+/);
        const clauses = text.match(/[^,;]+[,;]/g) || [];
        const functionWords = ['the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'i'];
        const punctuationMarks = text.match(/[.,!?;:]/g) || [];
        const lexicalWords = words.filter(word => !functionWords.includes(word.toLowerCase()));
        const uniqueWords = new Set(words.map(w => w.toLowerCase()));
        return {
            ...analyzeTextComplexity(text),
            lexicalDensity: lexicalWords.length / words.length,
            typeTokenRatio: uniqueWords.size / words.length,
            clauseCount: clauses.length,
            subordinationIndex: clauses.length / sentences.length,
            readabilityTrends: {
                complexity: [ /* historical data */],
                coherence: [ /* historical data */],
                timestamps: [ /* timestamps */]
            },
            stylometricFeatures: {
                averageWordLength: words.join('').length / words.length,
                sentenceLengthVariation: calculateVariation(sentences.map(s => s.split(/\s+/).length)),
                punctuationDensity: punctuationMarks.length / words.length,
                functionWordRatio: words.filter(w => functionWords.includes(w.toLowerCase())).length / words.length
            }
        };
    };
    const calculateVariation = (numbers) => {
        const mean = numbers.reduce((a, b) => a + b, 0) / numbers.length;
        const variance = numbers.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / numbers.length;
        return Math.sqrt(variance);
    };
    const generateResolutionStrategies = (conflict) => {
        const strategies = [
            {
                name: 'Smart Merge',
                description: 'Intelligently combine both versions preserving key information',
                confidence: 0.85,
                apply: () => {
                    const mergedText = generateMergedText(conflict.currentValue, conflict.incomingValue, conflict.baseValue);
                    handleFieldUpdate(conflict.field, mergedText);
                }
            },
            {
                name: 'Semantic Selection',
                description: 'Choose version with higher semantic richness',
                confidence: 0.75,
                apply: () => {
                    const currentMetrics = analyzeTextMetrics(String(conflict.currentValue));
                    const incomingMetrics = analyzeTextMetrics(String(conflict.incomingValue));
                    const betterVersion = currentMetrics.lexicalDensity > incomingMetrics.lexicalDensity
                        ? conflict.currentValue
                        : conflict.incomingValue;
                    handleFieldUpdate(conflict.field, betterVersion);
                }
            },
            {
                name: 'Historical Trend',
                description: 'Choose version more consistent with historical changes',
                confidence: 0.7,
                apply: () => {
                    // Implement historical trend analysis
                }
            }
        ];
        return strategies;
    };
    const TrendChart = ({ data, labels }) => (<react_chartjs_2_1.LineChart data={{
            labels,
            datasets: [{
                    label: 'Trend',
                    data,
                    borderColor: 'rgb(75, 192, 192)',
                    tension: 0.1
                }]
        }} options={{
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }}/>);
    const EnhancedDiffView = ({ current, incoming }) => {
        const diff = generateEnhancedDiff(current, incoming);
        const currentMetrics = analyzeTextMetrics(current);
        const incomingMetrics = analyzeTextMetrics(incoming);
        return (<div className="space-y-6">
                {/* Existing diff view */}
                <div className="grid grid-cols-2 gap-4">
                    {/* ... existing diff display ... */}
                </div>

                {/* Metrics Comparison */}
                <div className="bg-gray-50 p-4 rounded-lg">
                    <h4 className="text-sm font-medium mb-3">Text Analysis Comparison</h4>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <h5 className="text-xs font-medium text-gray-500">Current Version</h5>
                            <ul className="text-xs space-y-1">
                                <li>Lexical Density: {currentMetrics.lexicalDensity.toFixed(2)}</li>
                                <li>Type-Token Ratio: {currentMetrics.typeTokenRatio.toFixed(2)}</li>
                                <li>Readability: {currentMetrics.readability.fleschKincaid.toFixed(2)}</li>
                            </ul>
                        </div>
                        <div>
                            <h5 className="text-xs font-medium text-gray-500">Incoming Version</h5>
                            <ul className="text-xs space-y-1">
                                <li>Lexical Density: {incomingMetrics.lexicalDensity.toFixed(2)}</li>
                                <li>Type-Token Ratio: {incomingMetrics.typeTokenRatio.toFixed(2)}</li>
                                <li>Readability: {incomingMetrics.readability.fleschKincaid.toFixed(2)}</li>
                            </ul>
                        </div>
                    </div>
                </div>

                {/* Historical Trends */}
                <div className="bg-gray-50 p-4 rounded-lg">
                    <h4 className="text-sm font-medium mb-3">Historical Trends</h4>
                    <div className="h-40">
                        <TrendChart data={currentMetrics.readabilityTrends.complexity} labels={currentMetrics.readabilityTrends.timestamps.map(t => new Date(t).toLocaleDateString())}/>
                    </div>
                </div>
            </div>);
    };
    const ConflictResolutionView = () => (<div className="space-y-4">
            <div className="flex justify-between items-center">
                <h4 className="font-medium text-sm flex items-center gap-2">
                    <lucide_react_1.AlertTriangleIcon className="h-4 w-4 text-yellow-500"/>
                    Resolve Conflicts
                </h4>
                <button onClick={() => setShowConflicts(false)} className="p-1 hover:bg-gray-100 rounded-full">
                    <lucide_react_1.XIcon className="h-4 w-4"/>
                </button>
            </div>
            <ul className="space-y-4">
                {conflicts.map((conflict, index) => (<li key={index} className="border rounded-md p-3">
                        <div className="flex justify-between items-start mb-2">
                            <div className="font-medium text-sm">{conflict.field}</div>
                            {conflict.resolved && (<span className="text-green-500 text-xs flex items-center gap-1">
                                    <lucide_react_1.CheckIcon className="h-3 w-3"/>
                                    Resolved
                                </span>)}
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <div className="text-xs text-gray-500 mb-1">Current Version</div>
                                <div className="text-sm p-2 bg-gray-50 rounded">
                                    {String(conflict.currentValue)}
                                </div>
                            </div>
                            <div>
                                <div className="text-xs text-gray-500 mb-1">Incoming Version</div>
                                <div className="text-sm p-2 bg-gray-50 rounded">
                                    {String(conflict.incomingValue)}
                                </div>
                            </div>
                        </div>
                        {!conflict.resolved && (<div className="mt-2 flex justify-end gap-2">
                                <button onClick={() => resolveConflict(index, conflict.currentValue)} className="text-xs px-2 py-1 bg-gray-100 hover:bg-gray-200 rounded">
                                    Keep Current
                                </button>
                                <button onClick={() => resolveConflict(index, conflict.incomingValue)} className="text-xs px-2 py-1 bg-blue-500 text-white hover:bg-blue-600 rounded">
                                    Use Incoming
                                </button>
                            </div>)}
                    </li>))}
            </ul>
            {conflicts.every(c => c.resolved) && (<button onClick={applyResolutions} className="w-full py-2 bg-green-500 text-white rounded-md hover:bg-green-600">
                    Apply All Resolutions
                </button>)}
        </div>);
    const resolveConflict = (index, resolution) => {
        setConflicts(prev => prev.map((conflict, i) => i === index ? { ...conflict, resolved: true, resolution } : conflict));
    };
    const applyResolutions = () => {
        conflicts.forEach(conflict => {
            if (conflict.resolved) {
                if (conflict.field.startsWith('connection-')) {
                    const [_, characterId, field] = conflict.field.split('-');
                    handleUpdateConnection(characterId, {
                        [field]: conflict.resolution
                    });
                }
                else {
                    handleFieldUpdate(conflict.field, conflict.resolution);
                }
            }
        });
        setShowConflicts(false);
    };
    const analyzeDramaticaElements = (text) => {
        return {
            throughlines: {
                overallStory: analyzeOverallStoryThroughline(text),
                mainCharacter: analyzeMainCharacterThroughline(text),
                impactCharacter: analyzeImpactCharacterThroughline(text),
                relationship: analyzeRelationshipThroughline(text)
            },
            storyPoints: analyzeStoryPoints(text),
            characterArcs: analyzeCharacterArcs(text)
        };
    };
    const DramaticaInsightsView = () => (<div className="space-y-4">
            <div className="flex items-center gap-2">
                <lucide_react_1.BookOpenIcon className="h-4 w-4 text-blue-500"/>
                <h4 className="text-sm font-medium">Dramatica Analysis</h4>
            </div>

            {dramaticaAnalysis && (<div className="grid grid-cols-2 gap-4">
                    <div className="space-y-3">
                        <div>
                            <h5 className="text-xs font-medium text-gray-500">Overall Story</h5>
                            <ul className="text-xs space-y-1">
                                <li>Concern: {dramaticaAnalysis.throughlines.overallStory.concern}</li>
                                <li>Issue: {dramaticaAnalysis.throughlines.overallStory.issue}</li>
                                <li>Problem: {dramaticaAnalysis.throughlines.overallStory.problem}</li>
                            </ul>
                        </div>
                        <div>
                            <h5 className="text-xs font-medium text-gray-500">Main Character</h5>
                            <ul className="text-xs space-y-1">
                                <li>Approach: {dramaticaAnalysis.throughlines.mainCharacter.approach}</li>
                                <li>Growth: {dramaticaAnalysis.throughlines.mainCharacter.growthDirection}</li>
                                <li>Resolution: {dramaticaAnalysis.throughlines.mainCharacter.resolveChoice}</li>
                            </ul>
                        </div>
                    </div>
                    <div className="space-y-3">
                        <div>
                            <h5 className="text-xs font-medium text-gray-500">Story Points</h5>
                            <ul className="text-xs space-y-1">
                                <li>Goal: {dramaticaAnalysis.storyPoints.goal}</li>
                                <li>Requirements: {dramaticaAnalysis.storyPoints.requirements.join(', ')}</li>
                                <li>Consequences: {dramaticaAnalysis.storyPoints.consequences.join(', ')}</li>
                            </ul>
                        </div>
                        <div>
                            <h5 className="text-xs font-medium text-gray-500">Character Arcs</h5>
                            <ul className="text-xs space-y-1">
                                {dramaticaAnalysis.characterArcs.map(arc => (<li key={arc.characterId} className="flex items-center gap-1">
                                        <div className="w-2 h-2 rounded-full bg-blue-500"/>
                                        <span>{arc.dramaticaFunction}: {arc.archetype}</span>
                                    </li>))}
                            </ul>
                        </div>
                    </div>
                </div>)}

            <div className="mt-4">
                <h5 className="text-xs font-medium text-gray-500 mb-2">Character Arc Progression</h5>
                <div className="relative h-40">
                    <CharacterArcChart arcs={dramaticaAnalysis?.characterArcs || []} plotPoint={plotPoint}/>
                </div>
            </div>
        </div>);
    const CharacterArcChart = ({ arcs, plotPoint }) => {
        const chartData = {
            labels: ['Setup', 'Complication', 'Crisis', 'Resolution'],
            datasets: arcs.map(arc => ({
                label: arc.dramaticaFunction,
                data: arc.progression.map(p => calculateProgressionImpact(p, plotPoint)),
                borderColor: getCharacterColor(arc.characterId),
                backgroundColor: `${getCharacterColor(arc.characterId)}20`,
                tension: 0.4,
                fill: true,
                pointRadius: 4,
                pointHoverRadius: 6
            }))
        };
        return (<div className="space-y-4">
                <react_chartjs_2_1.LineChart data={chartData} options={{
                responsive: true,
                interaction: {
                    mode: 'nearest',
                    axis: 'x',
                    intersect: false
                },
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: { boxWidth: 12, font: { size: 10 } }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            max: 1,
                            ticks: { font: { size: 10 } }
                        },
                        x: {
                            ticks: { font: { size: 10 } }
                        }
                    }
                }
                    /  >
                    <div className="grid grid-cols-2 gap-2 text-xs">
                    {arcs.map(arc => (<div key={arc.characterId} className="p-2 bg-white rounded shadow-sm">
                            <div className="font-medium">{arc.dramaticaFunction}</div>
                            <div className="text-gray-500">
                                {arc.motivation} → {arc.purpose}
                            </div>
                        </div>))}
                </div>
            }}/>
            </div>);
    };
    const ThroughlineView = ({ type }) => {
        const throughline = dramaticaAnalysis?.throughlines[type];
        const details = throughlineDetails[type];
        return (<div className="space-y-3">
                <div className="flex items-center justify-between">
                    <h4 className="text-sm font-medium">{type.replace(/([A-Z])/g, ' $1').trim()}</h4>
                    <div className="flex items-center gap-1 text-xs text-gray-500">
                        <div className={`w-2 h-2 rounded-full ${details?.signposts.some(s => s.tension > 0.7) ? 'bg-red-500' : 'bg-green-500'}`}/>
                        {details?.quad}
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                        <div className="font-medium text-gray-500">Problem</div>
                        <div>{details?.problem}</div>
                    </div>
                    <div>
                        <div className="font-medium text-gray-500">Solution</div>
                        <div>{details?.solution}</div>
                    </div>
                </div>

                <div className="relative">
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-50 to-green-50 opacity-10"/>
                    <div className="relative">
                        <SignpostProgression signposts={details?.signposts || []}/>
                    </div>
                </div>
            </div>);
    };
    const SignpostProgression = ({ signposts }) => (<div className="flex justify-between items-center h-16">
            {signposts.map((post, index) => (<div key={index} className="flex flex-col items-center" style={{ height: `${post.tension * 100}%` }}>
                    <div className="text-xs font-medium">{post.dramaticaElement}</div>
                    <div className="w-2 bg-blue-500 rounded-t" style={{ height: `${post.tension * 100}%`, opacity: 0.5 + post.tension * 0.5 }}/>
                    <div className="text-[10px] text-gray-500">Act {index + 1}</div>
                </div>))}
        </div>);
    const ThematicArgumentView = ({ argument }) => (<div className="space-y-3 p-3 bg-gray-50 rounded-lg">
            <div className="text-sm font-medium">{argument.proposition}</div>
            
            <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                    <span className="text-gray-500">Focus:</span> {argument.elements.focus}
                </div>
                <div>
                    <span className="text-gray-500">Direction:</span> {argument.elements.direction}
                </div>
            </div>

            <div className="space-y-2">
                {argument.development.map((phase, index) => (<div key={index} className="text-xs">
                        <div className="font-medium">{phase.phase}</div>
                        <div>{phase.statement}</div>
                        <div className="text-gray-500 italic mt-1">{phase.counterpoint}</div>
                    </div>))}
            </div>
        </div>);
    const ThroughlineQuadrantView = () => (<div className="space-y-4">
            <h4 className="text-sm font-medium">Throughline Quadrants</h4>
            <div className="relative aspect-square">
                <div className="absolute inset-0 grid grid-cols-2 gap-1">
                    {Object.entries(dramaticaAnalysis?.throughlines || {}).map(([key, throughline], index) => {
            const quad = throughlineDetails[key]?.quad;
            const position = getQuadrantPosition(index);
            return (<div key={key} className="relative bg-gray-50 p-3 rounded-lg" style={{
                    gridColumn: position.col,
                    gridRow: position.row
                }}>
                                <div className="text-xs font-medium">{key}</div>
                                <div className="text-[10px] text-gray-500">{quad}</div>
                                <div className="mt-1 text-[10px]">
                                    {throughline.concern}
                                </div>
                                <div className="absolute bottom-0 left-0 right-0 h-1 bg-blue-500 rounded-full" style={{
                    opacity: storyEngineMetrics?.throughlineBalance[key] || 0
                }}/>
                            </div>);
        })}
                </div>
            </div>
        </div>);
    const ThematicProgressionView = () => (<div className="space-y-4">
            <h4 className="text-sm font-medium">Thematic Progression</h4>
            <div className="grid grid-cols-4 gap-2">
                {thematicArguments.map((argument, index) => (<div key={index} className="relative">
                        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-gray-50 opacity-20"/>
                        <div className="relative p-2">
                            <div className="text-xs font-medium truncate">
                                {argument.elements.focus}
                            </div>
                            <div className="mt-1 space-y-1">
                                {argument.development.map((phase, i) => (<div key={i} className="text-[10px] p-1 rounded" style={{
                    backgroundColor: getPhaseColor(i, argument.development.length)
                }}>
                                        {phase.statement}
                                    </div>))}
                            </div>
                        </div>
                    </div>))}
            </div>
        </div>);
    const CharacterDynamicsView = () => (<div className="space-y-4">
            <h4 className="text-sm font-medium">Character Dynamics</h4>
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <react_chartjs_2_1.RadarChart data={{
            labels: ['Motivation', 'Methodology', 'Evaluation', 'Purpose'],
            datasets: dramaticaAnalysis?.characterArcs.map(arc => ({
                label: arc.dramaticaFunction,
                data: [
                    getCharacterMetric(arc, 'motivation'),
                    getCharacterMetric(arc, 'methodology'),
                    getCharacterMetric(arc, 'evaluation'),
                    getCharacterMetric(arc, 'purpose')
                ],
                borderColor: getCharacterColor(arc.characterId),
                backgroundColor: `${getCharacterColor(arc.characterId)}20`,
                fill: true
            })) || []
        }} options={{
            scales: {
                r: {
                    beginAtZero: true,
                    max: 1
                }
            }
        }}/>
                </div>
                <div className="space-y-2">
                    {dramaticaAnalysis?.characterArcs.map(arc => (<div key={arc.characterId} className="text-xs">
                            <div className="font-medium">{arc.dramaticaFunction}</div>
                            <div className="grid grid-cols-2 gap-1 mt-1">
                                <div>Problem: {arc.problemSolving}</div>
                                <div>Approach: {getCharacterApproach(arc)}</div>
                            </div>
                        </div>))}
                </div>
            </div>
        </div>);
    const StoryEngineMetricsView = () => (<div className="space-y-4">
            <h4 className="text-sm font-medium">Story Engine Metrics</h4>
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <div className="text-xs font-medium text-gray-500">Throughline Balance</div>
                    <div className="mt-1 space-y-1">
                        {Object.entries(storyEngineMetrics?.throughlineBalance || {}).map(([key, value]) => (<div key={key} className="flex items-center gap-2">
                                <div className="text-[10px] w-24">{key}</div>
                                <div className="flex-1 h-1 bg-gray-200 rounded-full">
                                    <div className="h-full bg-blue-500 rounded-full" style={{ width: `${value * 100}%` }}/>
                                <div className="text-[10px] w-8 text-right">
                                    {(value * 100).toFixed(0)}%
                                </div>
                            </div>
                        ))}
                    </div>))}
                </div>
                <div>
                    <div className="text-xs font-medium text-gray-500">Character Dynamics</div>
                    <div className="mt-1 space-y-1">
                        {Object.entries(storyEngineMetrics?.characterDynamics || {}).map(([key, value]) => (<div key={key} className="flex items-center gap-2">
                                <div className="text-[10px] w-24">{key}</div>
                                <div className="flex-1 h-1 bg-gray-200 rounded-full">
                                    <div className="h-full bg-green-500 rounded-full" style={{ width: `${value * 100}%` }}/>
                                </div>
                                <div className="text-[10px] w-8 text-right">
                                    {(value * 100).toFixed(0)}%
                                </div>
                            </div>))}
                    </div>
                </div>
            </div>
        </div>
    );

    const StoryProgressionView: React.FC = () => (
        <div className="space-y-6">
            <h4 className="text-sm font-medium">Story Progression</h4>
            
            {/* Tension and Emotion Chart */}
            <div className="h-48 bg-gray-50 rounded-lg p-4">
                <react_chartjs_2_1.LineChart data={{
            labels: Array(progressionMetrics?.tensionCurve.length || 0).fill(''),
            datasets: [
                {
                    label: 'Tension',
                    data: progressionMetrics?.tensionCurve || [],
                    borderColor: 'rgb(239, 68, 68)',
                    fill: true,
                    backgroundColor: 'rgba(239, 68, 68, 0.1)',
                    tension: 0.4
                },
                ...progressionMetrics?.emotionalArcs.map(arc => ({
                    label: `${arc.characterId} Emotion`,
                    data: arc.values,
                    borderColor: getCharacterColor(arc.characterId),
                    borderDash: [5, 5],
                    fill: false
                })) || []
            ]
        }} options={{
            responsive: true,
            interaction: {
                intersect: false,
                mode: 'index'
            },
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }}/>
            </div>

            {/* Scene Complexity Bubble Chart */}
            <div className="h-48 bg-gray-50 rounded-lg p-4">
                <react_chartjs_2_1.BubbleChart data={{
            datasets: [{
                    label: 'Scene Complexity',
                    data: progressionMetrics?.sceneComplexity.map(scene => ({
                        x: scene.characters,
                        y: scene.complexity,
                        r: scene.subplots * 5
                    })) || [],
                    backgroundColor: 'rgba(59, 130, 246, 0.5)'
                }]
        }} options={{
            scales: {
                x: {
                    title: {
                        display: true,
                        text: 'Characters'
                    }
                },
                y: {
                    title: {
                        display: true,
                        text: 'Complexity'
                    }
                }
            }
        }}/>
            </div>

            {/* Thematic Strength Radar */}
            <div className="h-48 bg-gray-50 rounded-lg p-4">
                <react_chartjs_2_1.RadarChart data={{
            labels: Object.keys(progressionMetrics?.thematicStrength || {}),
            datasets: [{
                    label: 'Thematic Strength',
                    data: Object.values(progressionMetrics?.thematicStrength || {}),
                    backgroundColor: 'rgba(99, 102, 241, 0.2)',
                    borderColor: 'rgb(99, 102, 241)',
                    pointBackgroundColor: 'rgb(99, 102, 241)'
                }]
        }} options={{
            scales: {
                r: {
                    beginAtZero: true,
                    max: 1
                }
            }
        }}/>
            </div>
        </div>
    );

    const CharacterAnalysisView: React.FC = () => {}
        const characterMetrics = calculateCharacterMetrics(
            dramaticaAnalysis?.characterArcs || [],
            plotPoint
        );

        return (
            <div className="space-y-4">
                <h4 className="text-sm font-medium">Character Analysis</h4>
                
                {/* Character Interaction Network */}
                <div className="h-64 bg-gray-50 rounded-lg p-4">
                    <react_force_graph_1.ForceGraph2D graphData={characterMetrics.interactionNetwork} nodeAutoColorBy="group" nodeCanvasObject={(node, ctx, globalScale) => {
            // Custom node rendering
            const label = node.id;
            const fontSize = 12 / globalScale;
            ctx.font = `${fontSize}px Sans-Serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = node.color;
            ctx.fillText(label, node.x, node.y);
        }}/>
                </div>

                {/* Character Arc Comparison */}
                <div className="grid grid-cols-2 gap-4">
                    {characterMetrics.arcs.map(arc => (<div key={arc.characterId} className="bg-white p-3 rounded-lg shadow-sm">
                            <div className="text-sm font-medium mb-2">{arc.name}</div>
                            <div className="space-y-2">
                                <div className="flex justify-between text-xs">
                                    <span>Growth: {arc.growth}</span>
                                    <span>Change: {arc.change}</span>
                                </div>
                                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                                    <framer_motion_1.motion.div className="h-full bg-blue-500" initial={{ width: 0 }} animate={{ width: `${arc.completion * 100}%` }} transition={{ duration: 0.5 }}/>
                                </div>
                                <div className="text-xs text-gray-500">
                                    {arc.currentPhase}
                                </div>
                            </div>
                        </div>))}
                </div>
            </div>
        );
    };

    const InteractiveMetricsView: React.FC = () => {}
        const [selectedMetric, setSelectedMetric] = useState<string /> | null>(null);
        const springConfig = {stiffness}: 100, damping: 10 };
        const metricValue = useSpring(0, springConfig);

        useEffect(() => {}
            if (selectedMetric && storyEngineMetrics) {}
                const value = getMetricValue(selectedMetric);
                metricValue.set(value * 100);
            }
        }, [selectedMetric]);

        return (
            <div className="space-y-4">
                <div className="grid grid-cols-3 gap-2">
                    {Object.keys(storyEngineMetrics?.throughlineBalance || {}).map(key => (<framer_motion_1.motion.button key={key} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => setSelectedMetric(key)} className={`p-2 rounded-lg ${selectedMetric === key ? 'bg-blue-500 text-white' : 'bg-gray-50'}`}>
                            <div className="text-xs font-medium">{key}</div>
                            <framer_motion_1.motion.div className="mt-1 h-1 bg-gray-200 rounded-full overflow-hidden">
                                <framer_motion_1.motion.div className="h-full bg-current" style={{ width: metricValue }}/>
                            </framer_motion_1.motion.div>
                        </framer_motion_1.motion.button>))}
                </div>

                {selectedMetric && (<framer_motion_1.motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="p-4 bg-gray-50 rounded-lg">
                        <MetricDetails metric={selectedMetric}/>
                    </framer_motion_1.motion.div>)}
            </div>
        );
    };

    const ComparativeView: React.FC = () => (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h4 className="text-sm font-medium">Comparative Analysis</h4>
                <div className="flex gap-2">
                    <framer_motion_1.motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={handlePrevious} className="p-1 rounded-full hover:bg-gray-100">
                        <lucide_react_1.ChevronLeftIcon className="h-4 w-4"/>
                    </framer_motion_1.motion.button>
                    <framer_motion_1.motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={handleNext} className="p-1 rounded-full hover:bg-gray-100">
                        <lucide_react_1.ChevronRightIcon className="h-4 w-4"/>
                    </framer_motion_1.motion.button>
                </div>
            </div>

            <framer_motion_1.motion.div {...bind()} className="space-y-4">
                {/* Plot Point Comparison */}
                <div className="grid grid-cols-2 gap-4">
                    {comparativeAnalysis?.plotPoints.map(point => (<framer_motion_1.motion.div key={point.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="p-3 bg-white rounded-lg shadow-sm">
                            <div className="flex items-center justify-between">
                                <div className="text-xs font-medium">
                                    Similarity: {(point.similarity * 100).toFixed(0)}%
                                </div>
                                {point.suggestedMerge && (<framer_motion_1.motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => handleMerge(point.id)} className="text-xs text-blue-500">
                                        Merge
                                    </framer_motion_1.motion.button>)}
                            </div>
                            <div className="mt-2 space-y-1 text-xs">
                                {point.differences.map((diff, i) => (<framer_motion_1.motion.div key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.1 }} className="text-gray-500">
                                        • {diff}
                                    </framer_motion_1.motion.div>))}
                            </div>
                        </framer_motion_1.motion.div>))}
                </div>

                {/* Theme Progression */}
                <div className="relative h-48">
                    <framer_motion_1.motion.div style={{ scale }} className="absolute inset-0">
                        <react_chartjs_2_1.LineChart data={{
            labels: comparativeAnalysis?.themes.progression.map(p => p.phase) || [],
            datasets: [{
                    label: 'Theme Convergence',
                    data: comparativeAnalysis?.themes.progression.map(p => p.convergence) || [],
                    borderColor: 'rgb(59, 130, 246)',
                    tension: 0.4,
                    fill: true,
                    backgroundColor: 'rgba(59, 130, 246, 0.1)'
                }]
        }} options={{
            responsive: true,
            plugins: {
                legend: {
                    display: false
                }
            }
        }}/>
                    </framer_motion_1.motion.div>
                </div>
            </framer_motion_1.motion.div>
        </div>
    );

    const AISuggestionsView: React.FC = () => (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h4 className="text-sm font-medium flex items-center gap-2">
                    <lucide_react_1.BrainIcon className="h-4 w-4 text-purple-500"/>
                    AI Suggestions
                </h4>
                <div className="text-xs text-gray-500">
                    Based on Dramatica Theory
                </div>
            </div>

            <div className="space-y-3">
                {aiSuggestions.map((suggestion, index) => (<framer_motion_1.motion.div key={index} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }} className="p-4 bg-white rounded-lg shadow-sm border border-purple-100">
                        <div className="flex items-start justify-between">
                            <div>
                                <div className="text-sm font-medium flex items-center gap-2">
                                    {getSuggestionIcon(suggestion.type)}
                                    {suggestion.type.charAt(0).toUpperCase() + suggestion.type.slice(1)} Suggestion
                                </div>
                                <div className="mt-2 text-sm">{suggestion.suggestion}</div>
                            </div>
                            <div className="text-xs text-gray-500">
                                {(suggestion.confidence * 100).toFixed(0)}% confidence
                            </div>
                        </div>

                        {/* Interactive feedback buttons */}
                        <div className="mt-3 flex items-center gap-2">
                            <framer_motion_1.motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => handleSuggestionFeedback(suggestion.type, { helpful: true })} className="text-xs px-2 py-1 rounded bg-green-50 text-green-600 hover:bg-green-100">
                                Helpful
                            </framer_motion_1.motion.button>
                            <framer_motion_1.motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => handleSuggestionFeedback(suggestion.type, { helpful: false })} className="text-xs px-2 py-1 rounded bg-red-50 text-red-600 hover:bg-red-100">
                                Not Helpful
                            </framer_motion_1.motion.button>
                        </div>

                        {/* Learning metrics */}
                        {learningMetrics && (<div className="mt-2 text-xs text-gray-500">
                                Success rate: {(getLearningRate(suggestion.type) * 100).toFixed(0)}%
                            </div>)}
                    </framer_motion_1.motion.div>))}
            </div>
        </div>
    );

    const generateAISuggestions = useCallback(async () => {}
        const analysis = await analyzeNarrative(plotPoint);
        const suggestions: AISuggestion[] = [
            {type}: 'structure',
                suggestion: 'Consider strengthening the connection to the Overall Story throughline',
                confidence: 0.85,
                dramaticaContext: {throughline}: 'Overall Story',
                    element: 'Change',
                    storyPoint: 'Requirements'
                },
                impact: {tension}: 0.7,
                    clarity: 0.9,
                    engagement: 0.8
                },
                alternatives: [
                    {text}: 'Focus on the consequences of the action',
                        confidence: 0.75
                    },
                    {text}: 'Emphasize the goal achievement',
                        confidence: 0.65
                    }
                ]
            },
            {type}: 'character',
                suggestion: 'Deepen the impact character influence through thematic opposition',
                confidence: 0.9,
                dramaticaContext: {throughline}: 'Impact Character',
                    element: 'Influence',
                    archetype: 'Guardian'
                },
                impact: {tension}: 0.85,
                    clarity: 0.8,
                    engagement: 0.9
                },
                alternatives: []
            },
            {type}: 'theme',
                suggestion: 'Reinforce the thematic argument through character choices',
                confidence: 0.8,
                dramaticaContext: {element}: 'Choice',
                    storyPoint: 'Theme'
                },
                impact: {tension}: 0.7,
                    clarity: 0.95,
                    engagement: 0.85
                },
                alternatives: []
            }
        ];

        // Apply learning from previous feedback
        if (learningMetrics) {}
            return suggestions.map(suggestion => ({...suggestion,
            confidence}: adjustConfidence(suggestion, learningMetrics)
            }));
        }

        return suggestions;
    }, [plotPoint, learningMetrics]);

    const handleSuggestionFeedback = useCallback((
        suggestionId: string,
        feedback: Partial<AISuggestionFeedback>
    ) => {setSuggestionFeedback(prev => ({
            ...prev,
            [suggestionId]: {
                ...prev[suggestionId],
                ...feedback,
                context: {
                    plotPoint,
                    dramaticaContext: dramaticaAnalysis,
                    userActions: []
                }
            }
        }))};

        // Update learning metrics
        updateLearningMetrics(feedback);
    }, [plotPoint, dramaticaAnalysis]);

    const SuggestionCard: React.FC< {...suggestion}/>: AISuggestion; index: number }> = ({suggestion, index}) => (
        <framer_motion_1.motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }} className="p-4 bg-white rounded-lg shadow-sm border border-purple-100">
            <div className="flex items-start justify-between">
                <div>
                    <div className="text-sm font-medium flex items-center gap-2">
                        {getSuggestionIcon(suggestion.type)}
                        {suggestion.type.charAt(0).toUpperCase() + suggestion.type.slice(1)} Suggestion
                    </div>
                    <div className="mt-2 text-sm">{suggestion.suggestion}</div>
                </div>
                <div className="text-xs text-gray-500">
                    {(suggestion.confidence * 100).toFixed(0)}% confidence
                </div>
            </div>

            {/* Interactive feedback buttons */}
            <div className="mt-3 flex items-center gap-2">
                <framer_motion_1.motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => handleSuggestionFeedback(suggestion.type, { helpful: true })} className="text-xs px-2 py-1 rounded bg-green-50 text-green-600 hover:bg-green-100">
                    Helpful
                </framer_motion_1.motion.button>
                <framer_motion_1.motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => handleSuggestionFeedback(suggestion.type, { helpful: false })} className="text-xs px-2 py-1 rounded bg-red-50 text-red-600 hover:bg-red-100">
                    Not Helpful
                </framer_motion_1.motion.button>
            </div>

            {/* Learning metrics */}
            {learningMetrics && (<div className="mt-2 text-xs text-gray-500">
                    Success rate: {(getLearningRate(suggestion.type) * 100).toFixed(0)}%
                </div>)}
        </framer_motion_1.motion.div>
    );

    useEffect(() => {generateAISuggestions()};
    }, [plotPoint]);

    const LearningMetricsView: React.FC = () => (
        <div className="space-y-6">
            <h4 className="text-sm font-medium">Learning Metrics</h4>

            {/* Performance Trends */}
            <div className="h-48 bg-gray-50 rounded-lg p-4">
                <line_1.ResponsiveLine data={[
            {
                id: 'Success Rate',
                data: Object.entries(learningMetrics.suggestionPerformance).map(([type, data]) => ({
                    x: type,
                    y: data.successful / data.applied
                }))
            }
        ]} margin={{ top: 20, right: 20, bottom: 40, left: 40 }} axisBottom={{
            tickRotation: -45
        }} enablePoints={true} useMesh={true} enableSlices="x"/>
            </div>

            {/* Category Performance Heatmap */}
            <div className="h-48 bg-gray-50 rounded-lg p-4">
                <heatmap_1.ResponsiveHeatMap data={Object.entries(learningMetrics.suggestionPerformance).map(([type, data]) => ({
            id: type,
            ...data.contextualSuccess
        }))} margin={{ top: 20, right: 20, bottom: 40, left: 100 }} colors={{
            type: 'sequential',
            scheme: 'blues'
        }} axisTop={null} axisRight={null}/>
            </div>

            {/* Adaptive Thresholds */}
            <div className="grid grid-cols-3 gap-4">
                {Object.entries(learningMetrics.adaptiveThresholds).map(([key, value]) => (<div key={key} className="bg-white p-3 rounded-lg shadow-sm">
                        <div className="text-xs font-medium text-gray-500">{key}</div>
                        <div className="mt-1 flex items-center gap-2">
                            <div className="flex-1 h-1 bg-gray-200 rounded-full">
                                <div className="h-full bg-blue-500 rounded-full" style={{ width: `${value * 100}%` }}/>
                            </div>
                            <span className="text-xs">{(value * 100).toFixed(0)}%</span>
                        </div>
                    </div>))}
            </div>
        </div>
    );

    const updateLearningMetrics = (feedback: Partial<AISuggestionFeedback>) => {setLearningMetrics(prev => {
            const type = feedback.suggestionId || 'unknown';
            const performance = prev.suggestionPerformance[type] || {
                applied: 0,
                successful: 0,
                timeToApply: [],
                contextualSuccess: {}
            };
            // Update performance metrics
            const newPerformance = {
                ...performance,
                applied: performance.applied + 1,
                successful: performance.successful + (feedback.helpful ? 1 : 0),
                timeToApply: [...performance.timeToApply, Date.now()],
                contextualSuccess: {
                    ...performance.contextualSuccess,
                    [getCurrentContext()]: feedback.helpful ? 1 : 0
                }
            };
            // Adjust thresholds based on performance
            const successRate = newPerformance.successful / newPerformance.applied;
            const newThresholds = {
                confidence: adjustThreshold(prev.adaptiveThresholds.confidence, successRate),
                complexity: adjustThreshold(prev.adaptiveThresholds.complexity, successRate),
                relevance: adjustThreshold(prev.adaptiveThresholds.relevance, successRate)
            };
            return {
                ...prev,
                suggestionPerformance: {
                    ...prev.suggestionPerformance,
                    [type]: newPerformance
                },
                adaptiveThresholds: newThresholds
            };
        })};
    };

    const adjustThreshold = (current: number, successRate: number): number => {}
        const adjustment = 0.05;
        if (successRate > 0.8) return Math.min(1, current + adjustment);
        if (successRate < /> 0.6) return Math.max(0, current - adjustment);
        return current;
    };

    const getCurrentContext = (): string => {
    // Generate a context key based on current state
    }
        // Generate a context key based on current state
        return `${plotPoint.type}-${dramaticaAnalysis?.throughlines.overallStory.phase || 'unknown'}`;
    };

    const ErrorFallback: React.FC< {...error}/>: Error; resetErrorBoundary: () => void }> = ({error,
            resetErrorBoundary}) => (
        <div className="p-4 bg-red-50 rounded-lg">
            <div className="flex items-start gap-3">
                <lucide_react_1.AlertCircleIcon className="h-5 w-5 text-red-500 mt-0.5"/>
                <div className="flex-1">
                    <h3 className="text-sm font-medium text-red-800">Something went wrong</h3>
                    <p className="mt-1 text-sm text-red-700">{error.message}</p>
                    <button onClick={resetErrorBoundary} className="mt-3 text-sm text-red-600 hover:text-red-500">
                        Try again
                    </button>
                </div>
            </div>
        </div>
    );

    const LoadingOverlay: React.FC = () => (
        <div className="absolute inset-0 bg-white/80 flex items-center justify-center z-50">
            <div className="flex flex-col items-center gap-2">
                <lucide_react_1.LoaderIcon className="h-6 w-6 text-blue-500 animate-spin"/>
                <div className="text-sm text-gray-600">Processing...</div>
            </div>
        </div>
    );

    const ExportControls: React.FC = () => (
        <div className="flex items-center gap-2">
            <select value={exportFormat} onChange={e => setExportFormat(e.target.value)} className="text-xs border rounded-md px-2 py-1">
                <option value="json">JSON</option>
                <option value="pdf">PDF</option>
                <option value="md">Markdown</option>
            </select>
            <framer_motion_1.motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={handleExport} className="flex items-center gap-1 px-2 py-1 text-xs bg-blue-500 text-white rounded-md">
                <lucide_react_1.DownloadIcon className="h-3 w-3"/>
                Export
            </framer_motion_1.motion.button>
            <framer_motion_1.motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={handleShare} className="flex items-center gap-1 px-2 py-1 text-xs border border-gray-300 rounded-md">
                <lucide_react_1.ShareIcon className="h-3 w-3"/>
                Share
            </framer_motion_1.motion.button>
        </div>
    );

    const handleExport = async () => {}
        try {setExportProgress({
            status: 'processing',
            progress: 0,
            step: 'Preparing data...'
        })};

            const exportData = await prepareExportData(exportOptions);
            
            setExportProgress(prev => ({...prev,
            progress}: 30,
                step: 'Generating export file...'
            }));

            const file = await generateExportFile(exportData, exportOptions);
            
            setExportProgress(prev => ({...prev,
            progress}: 60,
                step: 'Processing file...'
            }));

            await processExportFile(file, exportOptions);
            
            setExportProgress(prev => ({...prev,
            progress}: 90,
                step: 'Saving file...'
            }));

            await saveExportFile(file, exportOptions);

            setExportProgress({status}: 'success',
                progress: 100,
                step: 'Export complete!'
            });

            setTimeout(() => {setExportProgress({
            status: 'idle',
            progress: 0,
            step: ''
        })};
            }, 2000);

        } catch (error) {console.error('Export failed:', error)};
            setExportProgress({status}: 'error',
                progress: 0,
                step: 'Export failed',
                error: error instanceof Error ? error.message : 'Unknown error occurred'
            });
        }
    };

    const handleShare = async () => {}
        try {setIsLoading(true)};
            const shareUrl = await generateShareUrl(plotPoint.id);
            
            switch (exportOptions.format) {}
                case 'clipboard':
                    await navigator.clipboard.writeText(shareUrl);
                    showToast('Link copied to clipboard!');
                    break;
                case 'email':
                    window.location.href = `mailto:?subject=Plot Point Analysis&body=${encodeURIComponent(shareUrl)}`;
                    break;
                case 'twitter':
                    window.open(`https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}`);
                    break;
                case 'linkedin':
                    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`);
                    break;
            }
        } catch (error) {console.error('Share failed:', error)};
            showToast('Failed to share', 'error');
        } finally {setIsLoading(false)};
        }
    };

    const ExportDialog: React.FC = () => (
        <div className="p-4 bg-white rounded-lg shadow-lg">
            <h3 className="text-sm font-medium mb-4">Export Options</h3>
            
            <div className="space-y-4">
                <div>
                    <label className="text-xs text-gray-500">Format</label>
                    <select value={exportOptions.format} onChange={e => setExportOptions(prev => ({
            ...prev,
            format: e.target.value
        }))} className="mt-1 w-full text-xs border rounded-md px-2 py-1">
                        <option value="json">JSON</option>
                        <option value="pdf">PDF</option>
                        <option value="md">Markdown</option>
                        <option value="docx">Word Document</option>
                        <option value="html">HTML</option>
                        <option value="csv">CSV</option>
                    </select>
                </div>

                <div className="space-y-2">
                    <label className="text-xs text-gray-500">Include</label>
                    <div className="space-y-1">
                        <label className="flex items-center gap-2">
                            <input type="checkbox" checked={exportOptions.includeMetrics} onChange={e => setExportOptions(prev => ({
            ...prev,
            includeMetrics: e.target.checked
        }))}/>
                            <span className="text-xs">Metrics & Analysis</span>
                        </label>
                        <label className="flex items-center gap-2">
                            <input type="checkbox" checked={exportOptions.includeSuggestions} onChange={e => setExportOptions(prev => ({
            ...prev,
            includeSuggestions: e.target.checked
        }))}/>
                            <span className="text-xs">AI Suggestions</span>
                        </label>
                        <label className="flex items-center gap-2">
                            <input type="checkbox" checked={exportOptions.includeHistory} onChange={e => setExportOptions(prev => ({
            ...prev,
            includeHistory: e.target.checked
        }))}/>
                            <span className="text-xs">Version History</span>
                        </label>
                    </div>
                </div>

                {exportProgress.status !== 'idle' && (<div className="space-y-2">
                        <div className="flex justify-between text-xs">
                            <span>{exportProgress.step}</span>
                            <span>{exportProgress.progress}%</span>
                        </div>
                        <Progress_1.Progress value={exportProgress.progress}/>
                    </div>)}

                {exportProgress.error && (<div className="p-2 bg-red-50 text-red-600 text-xs rounded">
                        {exportProgress.error}
                    </div>)}
            </div>
        </div>
    );

    const ShareMenu: React.FC = () => (
        <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg p-2">
            <div className="space-y-1">
                <button onClick={() => handleShare('clipboard')} className="w-full text-left px-2 py-1 text-xs hover:bg-gray-50 rounded">
                    Copy Link
                </button>
                <button onClick={() => handleShare('email')} className="w-full text-left px-2 py-1 text-xs hover:bg-gray-50 rounded">
                    Email
                </button>
                <button onClick={() => handleShare('twitter')} className="w-full text-left px-2 py-1 text-xs hover:bg-gray-50 rounded">
                    Twitter
                </button>
                <button onClick={() => handleShare('linkedin')} className="w-full text-left px-2 py-1 text-xs hover:bg-gray-50 rounded">
                    LinkedIn
                </button>
            </div>
        </div>
    );

    const RelationshipFilterView: React.FC = () => (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h4 className="text-sm font-medium">Relationship Filters</h4>
                <button onClick={() => setRelationshipFilters({
            type: [],
            strength: [0, 1],
            timeframe: [],
            conflict: false
        })} className="text-xs text-gray-500 hover:text-gray-700">
                    Reset
                </button>
            </div>

            <div className="space-y-2">
                <div>
                    <label className="text-xs text-gray-500">Relationship Type</label>
                    <select multiple value={relationshipFilters.type} onChange={e => setRelationshipFilters(prev => ({
            ...prev,
            type: Array.from(e.target.selectedOptions, option => option.value)
        }))} className="mt-1 w-full text-xs border rounded-md">
                        <option value="ally">Allies</option>
                        <option value="rival">Rivals</option>
                        <option value="mentor">Mentor/Student</option>
                        <option value="family">Family</option>
                    </select>
                </div>

                <div>
                    <label className="text-xs text-gray-500">Relationship Strength</label>
                    <div className="flex items-center gap-2">
                        <input type="range" min="0" max="1" step="0.1" value={relationshipFilters.strength[0]} onChange={e => setRelationshipFilters(prev => ({
            ...prev,
            strength: [Number(e.target.value), prev.strength[1]]
        }))} className="flex-1"/>
                        <span className="text-xs">to</span>
                        <input type="range" min="0" max="1" step="0.1" value={relationshipFilters.strength[1]} onChange={e => setRelationshipFilters(prev => ({
            ...prev,
            strength: [prev.strength[0], Number(e.target.value)]
        }))} className="flex-1"/>
                    </div>
                </div>

                <label className="flex items-center gap-2">
                    <input type="checkbox" checked={relationshipFilters.conflict} onChange={e => setRelationshipFilters(prev => ({
            ...prev,
            conflict: e.target.checked
        }))}/>
                    <span className="text-xs">Show Conflicts Only</span>
                </label>
            </div>
        </div>
    );

    const RelationshipSuggestionView: React.FC = () => (
        <div className="space-y-4">
            <h4 className="text-sm font-medium">Suggested Relationships</h4>
            <div className="space-y-2">
                {relationshipSuggestions.map((suggestion, index) => (<div key={index} className="p-3 bg-white rounded-lg shadow-sm border border-blue-100">
                        <div className="flex justify-between items-start">
                            <div>
                                <div className="text-sm font-medium">
                                    {suggestion.characters[0]} → {suggestion.characters[1]}
                                </div>
                                <div className="mt-1 text-xs text-gray-500">{suggestion.reason}</div>
                            </div>
                            <div className="text-xs text-gray-500">
                                {(suggestion.confidence * 100).toFixed(0)}%
                            </div>
                        </div>
                        <div className="mt-2 flex items-center gap-2">
                            <span className="text-xs text-gray-500">Conflict Potential:</span>
                            <div className="flex-1 h-1 bg-gray-200 rounded-full">
                                <div className="h-full bg-red-500 rounded-full" style={{ width: `${suggestion.conflictPotential * 100}%` }}/>
                            </div>
                        </div>
                        <div className="mt-2 flex justify-end">
                            <button onClick={() => handleAddRelationship(suggestion)} className="text-xs text-blue-500 hover:text-blue-600">
                                Add Relationship
                            </button>
                        </div>
                    </div>))}
            </div>
        </div>
    );

    const RelationshipConflictView: React.FC = () => (
        <div className="space-y-4">
            <h4 className="text-sm font-medium">Relationship Conflicts</h4>
            <div className="space-y-2">
                {relationshipConflicts.map((conflict, index) => (<div key={index} className="p-3 bg-white rounded-lg shadow-sm border border-red-100">
                        <div className="flex justify-between items-start">
                            <div>
                                <div className="text-sm font-medium">
                                    {conflict.characters[0]} ⚡ {conflict.characters[1]}
                                </div>
                                <div className="mt-1 text-xs">{conflict.description}</div>
                            </div>
                            <div className="text-xs text-red-500">
                                Severity: {(conflict.severity * 100).toFixed(0)}%
                            </div>
                        </div>
                        {conflict.resolution && (<div className="mt-2 text-xs text-gray-500">
                                Suggested Resolution: {conflict.resolution}
                            </div>)}
                    </div>))}
            </div>
        </div>
    );

    return (
        <react_error_boundary_1.ErrorBoundary FallbackComponent={ErrorFallback} onReset={() => {
            // Reset state here
        }}>
            <framer_motion_1.motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} className="absolute inset-0 bg-white p-4 rounded-lg shadow-lg z-10">
                {isLoading && <LoadingOverlay />}
                
                <div className="flex justify-between items-center mb-4">
                    <h3 className="font-semibold">Plot Point Details</h3>
                    <div className="flex items-center gap-4">
                        <ExportControls />
                        {isEditing && (<>
                                <button onClick={() => setShowCommandHistory(!showCommandHistory)} className="p-1 hover:bg-gray-100 rounded-full" title="Command History">
                                    <lucide_react_1.HistoryIcon className="h-4 w-4"/>
                                </button>
                                <button onClick={undo} disabled={currentCommandIndex < 0} className="p-1 hover:bg-gray-100 rounded-full disabled:opacity-50" title="Undo">
                                    <lucide_react_1.UndoIcon className="h-4 w-4"/>
                                </button>
                                <button onClick={redo} disabled={currentCommandIndex >= commandHistory.length - 1} className="p-1 hover:bg-gray-100 rounded-full disabled:opacity-50" title="Redo">
                                    <lucide_react_1.RedoIcon className="h-4 w-4"/>
                                </button>
                            </>)}
                        <button onClick={() => setIsEditing(!isEditing)} className="p-1 hover:bg-gray-100 rounded-full">
                            {isEditing ? <lucide_react_1.SaveIcon className="h-4 w-4"/> : <lucide_react_1.EditIcon className="h-4 w-4"/>}
                        </button>
                        <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-full">
                            <lucide_react_1.XIcon className="h-4 w-4"/>
                        </button>
                        {conflicts.length > 0 && (<button onClick={() => setShowConflicts(!showConflicts)} className="p-1 hover:bg-gray-100 rounded-full relative" title="Resolve Conflicts">
                                <lucide_react_1.GitCompareIcon className="h-4 w-4 text-yellow-500"/>
                                <span className="absolute -top-1 -right-1 bg-yellow-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                                    {conflicts.filter(c => !c.resolved).length}
                                </span>
                            </button>)}
                    </div>
                </div>

                {showCommandHistory ? (<CommandHistoryView />) : (<div className="space-y-4">
                        <div>
                            <div className="text-sm font-medium text-gray-500">Description</div>
                            {isEditing ? (<textarea value={editedPoint.description} onChange={e => handleFieldUpdate('description', e.target.value)} className="mt-1 w-full p-2 border rounded-md" rows={3}/>) : (<p className="mt-1">{plotPoint.description}</p>)}
                        </div>

                        <div>
                            <div className="text-sm font-medium text-gray-500">Impact</div>
                            {isEditing ? (<input type="range" min="0" max="100" value={editedPoint.importance * 100} onChange={e => handleFieldUpdate('importance', Number(e.target.value) / 100)} className="mt-1 w-full"/>) : (<div className="mt-1 flex items-center gap-2">
                                    <div className="flex-1 h-2 bg-gray-200 rounded-full">
                                        <div className="h-full bg-blue-500 rounded-full" style={{ width: `${plotPoint.importance * 100}%` }}/>
                                    </div>
                                    <span className="text-sm text-gray-600">
                                        {(plotPoint.importance * 100).toFixed(0)}%
                                    </span>
                                </div>)}
                        </div>

                        <div>
                            <div className="flex justify-between items-center">
                                <div className="text-sm font-medium text-gray-500">Character Connections</div>
                                {isEditing && (<div className="flex gap-2">
                                        <select value={selectedCharacter} onChange={e => setSelectedCharacter(e.target.value)} className="text-sm border rounded-md">
                                            <option value="">Select character...</option>
                                            {narrativeAnalysis.characters.map(char => (<option key={char.id} value={char.id}>
                                                    {char.name}
                                                </option>))}
                                        </select>
                                        <button onClick={handleAddConnection} className="px-2 py-1 text-sm bg-blue-500 text-white rounded-md" disabled={!selectedCharacter}>
                                            Add
                                        </button>
                                    </div>)}
                            </div>
                            <ul className="mt-2 space-y-2">
                                {editedPoint.characterConnections?.map(conn => (<li key={conn.characterId} className="flex items-start gap-2">
                                        <div className="w-2 h-2 rounded-full bg-blue-500 mt-2"/>
                                        {isEditing ? (<div className="flex-1 space-y-2">
                                                <input value={conn.description} onChange={e => handleUpdateConnection(conn.characterId, { description: e.target.value })} className="w-full p-1 text-sm border rounded"/>
                                                <div className="flex items-center gap-2">
                                                    <input type="range" min="-5" max="5" value={conn.impact} onChange={e => handleUpdateConnection(conn.characterId, { impact: Number(e.target.value) })} className="flex-1"/>
                                                    <span className="text-sm text-gray-600">
                                                        Impact: {conn.impact > 0 ? '+' : ''}{conn.impact}
                                                    </span>
                                                    <button onClick={() => handleRemoveConnection(conn.characterId)} className="p-1 text-red-500 hover:bg-red-50 rounded">
                                                        <lucide_react_1.XIcon className="h-4 w-4"/>
                                                    </button>
                                                </div>
                                            </div>) : (<div className="flex-1">
                                                <span>{conn.description}</span>
                                                <div className="text-sm text-gray-500">
                                                    Impact: {conn.impact > 0 ? '+' : ''}{conn.impact}
                                                </div>
                                            </div>)}
                                    </li>))}
                            </ul>
                        </div>

                        {isEditing && (<div>
                                <div className="text-sm font-medium text-gray-500">Type</div>
                                <select value={editedPoint.type} onChange={e => handleFieldUpdate('type', e.target.value)} className="mt-1 w-full p-2 border rounded-md">
                                    <option value="major">Major</option>
                                    <option value="minor">Minor</option>
                                    <option value="background">Background</option>
                                </select>
                            </div>)}

                        {/* Show validation errors */}
                        {Object.keys(errors).length > 0 && (<div className="bg-red-50 p-3 rounded-md">
                                <div className="flex items-center gap-2 text-red-600 mb-2">
                                    <lucide_react_1.AlertCircleIcon className="h-4 w-4"/>
                                    <span className="text-sm font-medium">Please fix the following errors:</span>
                                </div>
                                <ul className="text-sm text-red-600 space-y-1">
                                    {Object.entries(errors).map(([key, error]) => (<li key={key}>{error}</li>))}
                                </ul>
                            </div>)}

                        {isEditing && (<div className="flex justify-end gap-2">
                                <button onClick={() => setIsEditing(false)} className="px-3 py-1 text-sm text-gray-600 hover:bg-gray-100 rounded-md">
                                    Cancel
                                </button>
                                <button onClick={handleSave} className="px-3 py-1 text-sm bg-blue-500 text-white rounded-md">
                                    Save Changes
                                </button>
                            </div>)}
                    </div>)}

                {showConflicts ? (<ConflictResolutionView />) : (
        // ... existing content
        )}

                <AISuggestionsView />
                <LearningMetricsView />
            </framer_motion_1.motion.div>
        </react_error_boundary_1.ErrorBoundary>
    );
};

export const AnalysisContent: React.FC<AnalysisContentProps> = ({analysis,
            onConfirm}) => {}
    const {textAnalysis, narrativeAnalysis, metadata} = analysis;
    const [selectedRelationship, setSelectedRelationship] = useState< {...source}/>: CharacterNode;
        target: CharacterNode;
    } | null>(null);
    const [selectedPlotPoint, setSelectedPlotPoint] = useState<PlotPoint /> | null>(null);
    
    return (
        <div className="text-sm text-gray-700 relative">
            {/* Basic Statistics */}
            <CollapsibleSection title="Basic Statistics" defaultOpen>
                <framer_motion_1.motion.div className="grid grid-cols-2 gap-2" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
                    <div>
                        <span className="text-gray-500">Words:</span>{' '}
                        {textAnalysis.wordCount}
                    </div>
                    <div>
                        <span className="text-gray-500">Characters:</span>{' '}
                        {textAnalysis.charCount}
                    </div>
                    <div>
                        <span className="text-gray-500">Reading Time:</span>{' '}
                        {textAnalysis.readingTime} min
                    </div>
                    <div>
                        <span className="text-gray-500">Paragraphs:</span>{' '}
                        {textAnalysis.paragraphCount}
                    </div>
                </framer_motion_1.motion.div>
            </CollapsibleSection>

            {/* Characters */}
            <CollapsibleSection title="Characters">
                <CharacterRelationships_1.CharacterRelationships characters={narrativeAnalysis.characters} onNodeClick={(character) => {
            // Handle node click
        }} onRelationshipClick={(source, target) => {
            setSelectedRelationship({ source, target });
        }}/>
                
                <framer_motion_1.AnimatePresence>
                    {selectedRelationship && (<RelationshipDetails_1.RelationshipDetails source={selectedRelationship.source} target={selectedRelationship.target} onClose={() => setSelectedRelationship(null)} onUpdateRelationship={(type) => {
                // Handle relationship update
            }}/>)}
                </framer_motion_1.AnimatePresence>

                <ul className="space-y-2">
                    <framer_motion_1.AnimatePresence>
                        {narrativeAnalysis.characters.map((character, index) => (<ListItem key={character.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} transition={{ delay: index * 0.1 }} className="flex items-start gap-2">
                                <div className="flex-1">
                                    <div className="font-medium">{character.name}</div>
                                    <div className="text-xs text-gray-500">
                                        {character.type}
                                    </div>
                                    {character.description && (<div className="text-xs mt-1">
                                            {character.description}
                                        </div>)}
                                </div>
                                {character.relationships.length > 0 && (<div className="text-xs text-gray-500">
                                        {character.relationships.length} relationships
                                    </div>)}
                            </ListItem>))}
                    </framer_motion_1.AnimatePresence>
                </ul>
            </CollapsibleSection>

            {/* Themes */}
            <CollapsibleSection title="Themes">
                <ul className="space-y-2">
                    <framer_motion_1.AnimatePresence>
                        {narrativeAnalysis.themes.map((theme, index) => (<ListItem key={theme.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} transition={{ delay: index * 0.1 }} className="flex items-center gap-2">
                                <div className="flex-1">
                                    <div className="font-medium">{theme.name}</div>
                                    <div className="text-xs text-gray-500">
                                        Strength: {(theme.strength * 100).toFixed(0)}%
                                    </div>
                                </div>
                                <framer_motion_1.motion.div className="w-20 h-2 bg-gray-200 rounded-full overflow-hidden" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: index * 0.1 + 0.2 }}>
                                    <framer_motion_1.motion.div className="h-full bg-blue-500 rounded-full" initial={{ width: 0 }} animate={{ width: `${theme.strength * 100}%` }} transition={{
                duration: 0.5,
                delay: index * 0.1 + 0.3,
                ease: 'easeOut'
            }}/>
                                </framer_motion_1.motion.div>
                            </ListItem>))}
                    </framer_motion_1.AnimatePresence>
                </ul>
            </CollapsibleSection>

            {/* Plot Points */}
            <CollapsibleSection title="Plot Points">
                <ul className="space-y-2">
                    {narrativeAnalysis.plotPoints.slice(0, 5).map(point => (<li key={point.id} className="flex items-start gap-2">
                            <div className="flex-1">
                                <div className="text-xs">{point.description}</div>
                                <div className="text-xs text-gray-500 mt-1">
                                    Importance: {(point.importance * 100).toFixed(0)}%
                                </div>
                            </div>
                            <button onClick={() => setSelectedPlotPoint(point)} className="p-1 hover:bg-gray-100 rounded-full" title="View Details">
                                <lucide_react_1.EyeIcon className="h-4 w-4"/>
                            </button>
                        </li>))}
                </ul>
            </CollapsibleSection>

            {/* Plot Point Detail Modal */}
            <framer_motion_1.AnimatePresence>
                {selectedPlotPoint && (<PlotPointDetail plotPoint={selectedPlotPoint} onClose={() => setSelectedPlotPoint(null)} onUpdate={() => {
                // Handle plot point update
            }}/>)}
            </framer_motion_1.AnimatePresence>

            {/* Confidence and Actions */}
            <div className="mt-4 flex items-center justify-between text-xs text-gray-500">
                <div>
                    Confidence: {(metadata.confidence * 100).toFixed(0)}%
                </div>
                {onConfirm && (<div className="flex gap-2">
                        <button onClick={() => onConfirm(true)} className="p-1 hover:text-green-500 transition-colors" title="Confirm Analysis">
                            <lucide_react_1.ThumbsUpIcon className="h-4 w-4"/>
                        </button>
                        <button onClick={() => onConfirm(false)} className="p-1 hover:text-red-500 transition-colors" title="Reject Analysis">
                            <lucide_react_1.ThumbsDownIcon className="h-4 w-4"/>
                        </button>
                    </div>)}
            </div>
        </div>
    ); 
}</></></></>);
};
