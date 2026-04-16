"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const react_chartjs_2_1 = require("react-chartjs-2");
const react_chartjs_2_2 = require("react-chartjs-2");
const StoryDynamicsVisualization = ({ characters, plotPoints }) => {
    // Prepare data for emotional arcs
    const emotionalData = {
        labels: plotPoints.map(point => point.time), // Assuming plot points have a time attribute
        datasets: characters.map(character => ({
            label: character.name,
            data: character.emotionalArc, // Assuming each character has an emotional arc
            borderColor: character.color,
            fill: false,
        })),
    };
    // Prepare data for character interactions
    const interactionData = {
        labels: characters.map(character => character.name),
        datasets: [{
                label: 'Interactions',
                data: characters.map(character => character.interactions.length), // Assuming interactions are stored
                backgroundColor: 'rgba(75, 192, 192, 0.2)',
                borderColor: 'rgba(75, 192, 192, 1)',
                borderWidth: 1,
            }],
    };
    return (<div>
      <h2>Story Dynamics Visualization</h2>
      <div>
        <h3>Emotional Arcs</h3>
        <react_chartjs_2_1.Line data={emotionalData}/>
      </div>
      <div>
        <h3>Character Interactions</h3>
        <react_chartjs_2_2.Bar data={interactionData}/>
      </div>
    </div>);
};
exports.default = StoryDynamicsVisualization;
