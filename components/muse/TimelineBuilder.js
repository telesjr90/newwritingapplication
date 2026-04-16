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
const TimelineBuilder = () => {
    const [title, setTitle] = (0, react_1.useState)('');
    const [events, setEvents] = (0, react_1.useState)([]);
    const handleAddEvent = () => {
        const newEvent = { id: Date.now().toString(), title: '', description: '', date: new Date() };
        setEvents([...events, newEvent]);
    };
    const handleSaveTimeline = () => {
        const timeline = { id: Date.now().toString(), title, events };
        firebaseConfig_1.database.ref('storyTimelines').push(timeline); // Save to Firebase
        // Reset fields
        setTitle('');
        setEvents([]);
    };
    return (<div>
      <h2>Timeline Builder</h2>
      <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Timeline Title"/>
      <button onClick={handleAddEvent}>Add Event</button>
      <button onClick={handleSaveTimeline}>Save Timeline</button>
      <ul>
        {events.map((event) => (<li key={event.id}>
            <input type="text" value={event.title} onChange={(e) => setEvents(events.map(e => e.id === event.id ? { ...e, title: e.target.value } : e))} placeholder="Event Title"/>
            <textarea value={event.description} onChange={(e) => setEvents(events.map(e => e.id === event.id ? { ...e, description: e.target.value } : e))} placeholder="Event Description"/>
            <input type="date" value={event.date.toISOString().split('T')[0]} // Format date for input
         onChange={(e) => setEvents(events.map(e => e.id === event.id ? { ...e, date: new Date(e.target.value) } : e))}/>
          </li>))}
      </ul>
    </div>);
};
exports.default = TimelineBuilder;
