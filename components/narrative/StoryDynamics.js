"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StoryDynamics = void 0;
const react_1 = __importDefault(require("react"));
const ThematicElementsBreakdown_1 = require("./ThematicElementsBreakdown");
const StoryDynamics = ({ characters, themes }) => {
    return (<div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-6">Story Dynamics</h2>
      <div className="space-y-8">
        <ThematicElementsBreakdown_1.ThematicElementsBreakdown themes={themes}/>
        {/* Add more components as needed */}
      </div>
    </div>);
};
exports.StoryDynamics = StoryDynamics;
