"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
require("./ConflictResolutionAnalysis.css"); // Import the CSS file
const ConflictResolutionAnalysis = ({ characters, conflicts }) => {
    // Analyze conflicts
    const conflictSummary = conflicts.map(conflict => {
        const character = characters.find(char => char.id === conflict.characterId);
        return {
            characterName: character ? character.name : 'Unknown',
            type: conflict.type,
            intensity: conflict.intensity,
            resolved: conflict.resolution ? 'Resolved' : 'Unresolved',
        };
    });
    return (<div className="container">
      <h2>Conflict Resolution Analysis</h2>
      <table>
        <thead>
          <tr>
            <th>Character</th>
            <th>Conflict Type</th>
            <th>Intensity</th>
            <th>Resolution Status</th>
          </tr>
        </thead>
        <tbody>
          {conflictSummary.map((conflict, index) => (<tr key={index}>
              <td>{conflict.characterName}</td>
              <td>{conflict.type}</td>
              <td>{conflict.intensity}</td>
              <td className={conflict.resolved === 'Resolved' ? 'resolved' : 'unresolved'}>
                {conflict.resolved}
              </td>
            </tr>))}
        </tbody>
      </table>
    </div>);
};
exports.default = ConflictResolutionAnalysis;
