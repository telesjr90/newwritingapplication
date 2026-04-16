"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ErrorDisplay = void 0;
const react_1 = __importDefault(require("react"));
const ErrorDisplay = ({ error }) => (<div className="bg-red-50 border border-red-200 rounded-lg p-4 m-4">
    <h3 className="text-red-800 font-medium mb-2">Error</h3>
    <p className="text-red-600">{error.message}</p>
  </div>);
exports.ErrorDisplay = ErrorDisplay;
