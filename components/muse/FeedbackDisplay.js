"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const FeedbackDisplay = ({ feedback }) => {
    return (<div>
      <h3>Feedback</h3>
      <ul>
        {feedback.map((message, index) => (<li key={index}>{message}</li>))}
      </ul>
    </div>);
};
exports.default = FeedbackDisplay;
