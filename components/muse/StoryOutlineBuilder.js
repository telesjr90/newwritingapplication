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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importStar(require("react"));
const firebaseConfig_1 = require("../../firebaseConfig");
const GuidedFrameworks_1 = __importDefault(require("./GuidedFrameworks"));
const FeedbackDisplay_1 = __importDefault(require("./FeedbackDisplay"));
const feedback_1 = require("../../utils/feedback");
const export_1 = require("../../utils/export");
const StoryOutlineBuilder = () => {
    const [title, setTitle] = (0, react_1.useState)('');
    const [acts, setActs] = (0, react_1.useState)([]);
    const [feedback, setFeedback] = (0, react_1.useState)([]);
    (0, react_1.useEffect)(() => {
        const outline = { id: Date.now().toString(), title, acts };
        const feedbackMessages = (0, feedback_1.analyzeOutline)(outline);
        setFeedback(feedbackMessages);
    }, [title, acts]);
    const handleAddAct = () => {
        const newAct = { id: Date.now().toString(), title: '', scenes: [] };
        setActs([...acts, newAct]);
    };
    const handleSelectTemplate = (template) => {
        setTitle(template.title);
        const newActs = template.acts.map(act => ({
            id: act.title,
            title: act.title,
            scenes: act.scenes.map(scene => ({ id: scene.title, title: scene.title, description: scene.description })),
        }));
        setActs(newActs);
    };
    const handleSaveOutline = () => {
        const outline = { id: Date.now().toString(), title, acts };
        firebaseConfig_1.database.ref('storyOutlines').push(outline);
        setTitle('');
        setActs([]);
    };
    const handleExport = (format) => {
        const outline = { id: Date.now().toString(), title, acts };
        if (format === 'pdf') {
            (0, export_1.exportToPDF)(outline);
        }
        else if (format === 'word') {
            (0, export_1.exportToWord)(outline);
        }
        else if (format === 'text') {
            (0, export_1.exportToPlainText)(outline);
        }
    };
    return (<div>
      <h2>Story Outline Builder</h2>
      <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Story Title"/>
      <button onClick={handleAddAct}>Add Act</button>
      <button onClick={handleSaveOutline}>Save Outline</button>
      <GuidedFrameworks_1.default onSelectTemplate={handleSelectTemplate}/>
      <FeedbackDisplay_1.default feedback={feedback}/>
      <div>
        <h3>Export Options</h3>
        <button onClick={() => handleExport('pdf')}>Export as PDF</button>
        <button onClick={() => handleExport('word')}>Export as Word</button>
        <button onClick={() => handleExport('text')}>Export as Plain Text</button>
      </div>
      <ul>
        {acts.map((act) => (<li key={act.id}>
            <input type="text" value={act.title} onChange={(e) => setActs(acts.map(a => a.id === act.id ? { ...a, title: e.target.value } : a))} placeholder="Act Title"/>
            <button onClick={() => handleAddScene(act.id)}>Add Scene</button>
            <ul>
              {act.scenes.map((scene) => (<li key={scene.id}>
                  <input type="text" value={scene.title} onChange={(e) => setActs(acts.map(a => a.id === act.id ? { ...a, scenes: a.scenes.map(s => s.id === scene.id ? { ...s, title: e.target.value } : s) } : a))} placeholder="Scene Title"/>
                  <textarea value={scene.description} onChange={(e) => setActs(acts.map(a => a.id === act.id ? { ...a, scenes: a.scenes.map(s => s.id === scene.id ? { ...s, description: e.target.value } : s) } : a))} placeholder="Scene Description"/>
                </li>))}
            </ul>
          </li>))}
      </ul>
    </div>);
};
exports.default = StoryOutlineBuilder;
