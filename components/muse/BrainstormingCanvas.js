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
require("./BrainstormingCanvas.css"); // Import CSS for styling
const BrainstormingCanvas = () => {
    const [ideas, setIdeas] = (0, react_1.useState)([]);
    const [newIdeaText, setNewIdeaText] = (0, react_1.useState)('');
    const handleAddIdea = () => {
        if (newIdeaText.trim()) {
            const newIdea = {
                id: Date.now().toString(),
                text: newIdeaText,
                x: Math.random() * 800, // Random X position
                y: Math.random() * 600, // Random Y position
            };
            setIdeas([...ideas, newIdea]);
            setNewIdeaText('');
        }
    };
    const handleDragEnd = (e, id) => {
        const updatedIdeas = ideas.map(idea => {
            if (idea.id === id) {
                return { ...idea, x: e.clientX, y: e.clientY };
            }
            return idea;
        });
        setIdeas(updatedIdeas);
    };
    return (<div className="brainstorming-canvas">
      <h2>Brainstorming Canvas</h2>
      <input type="text" value={newIdeaText} onChange={(e) => setNewIdeaText(e.target.value)} placeholder="Enter your idea..."/>
      <button onClick={handleAddIdea}>Add Idea</button>
      <div className="canvas">
        {ideas.map(idea => (<div key={idea.id} className="idea" draggable onDragEnd={(e) => handleDragEnd(e, idea.id)} style={{ left: idea.x, top: idea.y }}>
            {idea.text}
          </div>))}
      </div>
    </div>);
};
exports.default = BrainstormingCanvas;
