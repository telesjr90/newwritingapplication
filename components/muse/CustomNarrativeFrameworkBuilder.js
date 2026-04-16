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
const react_beautiful_dnd_1 = require("react-beautiful-dnd");
const CustomNarrativeFrameworkBuilder = () => {
    const [frameworkName, setFrameworkName] = (0, react_1.useState)('');
    const [keyPoints, setKeyPoints] = (0, react_1.useState)([]);
    const [newKeyPoint, setNewKeyPoint] = (0, react_1.useState)('');
    const handleAddKeyPoint = () => {
        if (newKeyPoint) {
            setKeyPoints([...keyPoints, newKeyPoint]);
            setNewKeyPoint('');
        }
    };
    const onDragEnd = (result) => {
        if (!result.destination)
            return;
        const reorderedKeyPoints = Array.from(keyPoints);
        const [removed] = reorderedKeyPoints.splice(result.source.index, 1);
        reorderedKeyPoints.splice(result.destination.index, 0, removed);
        setKeyPoints(reorderedKeyPoints);
    };
    return (<div>
            <h2>Custom Narrative Framework Builder</h2>
            <input type="text" value={frameworkName} onChange={(e) => setFrameworkName(e.target.value)} placeholder="Framework Name"/>
            <h3>Key Points</h3>
            <input type="text" value={newKeyPoint} onChange={(e) => setNewKeyPoint(e.target.value)} placeholder="Add Key Point"/>
            <button onClick={handleAddKeyPoint}>Add Key Point</button>
            <react_beautiful_dnd_1.DragDropContext onDragEnd={onDragEnd}>
                <react_beautiful_dnd_1.Droppable droppableId="keyPoints">
                    {(provided) => (<ul {...provided.droppableProps} ref={provided.innerRef}>
                            {keyPoints.map((point, index) => (<react_beautiful_dnd_1.Draggable key={point} draggableId={point} index={index}>
                                    {(provided) => (<li ref={provided.innerRef} {...provided.draggableProps} {...provided.dragHandleProps}>
                                            {point}
                                        </li>)}
                                </react_beautiful_dnd_1.Draggable>))}
                            {provided.placeholder}
                        </ul>)}
                </react_beautiful_dnd_1.Droppable>
            </react_beautiful_dnd_1.DragDropContext>
        </div>);
};
exports.default = CustomNarrativeFrameworkBuilder;
