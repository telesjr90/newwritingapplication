"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const storyTemplates_1 = require("../../types/storyTemplates");
const GuidedFrameworks = ({ onSelectTemplate }) => {
    return (<div>
      <h2>Guided Frameworks</h2>
      <ul>
        {storyTemplates_1.storyTemplates.map((template) => (<li key={template.id}>
            <button onClick={() => onSelectTemplate(template)}>{template.title}</button>
          </li>))}
      </ul>
    </div>);
};
exports.default = GuidedFrameworks;
