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
const firebaseConfig_1 = require("../../firebaseConfig");
const CollaborativeWorkspace = () => {
    const [ideas, setIdeas] = (0, react_1.useState)([]);
    const [newIdea, setNewIdea] = (0, react_1.useState)('');
    const [notification, setNotification] = (0, react_1.useState)('');
    (0, react_1.useEffect)(() => {
        const ideasRef = firebaseConfig_1.database.ref('ideas');
        ideasRef.on('value', (snapshot) => {
            const ideasData = snapshot.val();
            const ideasArray = ideasData ? Object.values(ideasData) : [];
            setIdeas(ideasArray);
        });
        ideasRef.on('child_added', (snapshot) => {
            setNotification('A new idea has been added!');
            setTimeout(() => setNotification(''), 3000); // Clear notification after 3 seconds
        });
        return () => ideasRef.off(); // Cleanup listener on unmount
    }, []);
    const handleAddIdea = () => {
        if (newIdea.trim()) {
            const idea = { text: newIdea, createdAt: Date.now() };
            firebaseConfig_1.database.ref('ideas').push(idea); // Push new idea to Firebase
            setNewIdea('');
        }
    };
    return (<div>
      <h2>Collaborative Workspace</h2>
      <input type="text" value={newIdea} onChange={(e) => setNewIdea(e.target.value)} placeholder="Add a new idea..."/>
      <button onClick={handleAddIdea}>Add Idea</button>
      <ul>
        {ideas.map((idea, index) => (<li key={index}>{idea.text}</li>))}
      </ul>
      {notification && <div>{notification}</div>}
    </div>);
};
exports.default = CollaborativeWorkspace;
