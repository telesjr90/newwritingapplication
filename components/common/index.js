"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Tooltip = exports.Select = exports.ProgressBar = exports.TextArea = exports.Button = void 0;
const Button_1 = __importDefault(require("./Button"));
const TextArea_1 = __importDefault(require("./TextArea"));
const ProgressBar_1 = __importDefault(require("./ProgressBar"));
const Select_1 = __importDefault(require("./Select"));
const Tooltip_1 = __importDefault(require("./Tooltip"));
// Button component
const Button = ({ children, className = '', variant = 'primary', disabled = false, ...props }) => className = {} `
            px-4 py-2 rounded-md font-medium transition-colors
            ${variant === 'primary'
    ? 'bg-blue-500 text-white hover:bg-blue-600'
    : 'bg-gray-200 text-gray-800 hover:bg-gray-300'}
            ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
            ${className}
        `;
exports.Button = Button;
disabled = { disabled };
{
    props;
}
    >
        { children }
    < /button>;
;
// TextArea component
const TextArea = ({ className = '', ...props }) => className = {} `
            w-full p-3 border rounded-md
            focus:ring-2 focus:ring-blue-500 focus:border-transparent
            ${className}
        `;
exports.TextArea = TextArea;
{
    props;
}
/>;
;
// ProgressBar component
const ProgressBar = ({ progress, className = '' }) => className = {} `h-2 bg-gray-200 rounded-full ${className}`;
exports.ProgressBar = ProgressBar;
 >
    className;
"h-full bg-blue-500 rounded-full transition-all duration-300";
style = {};
{
    width: `${progress}%`;
}
/>
    < /div>;
;
// Select component
const Select = ({ options, value, onChange, className = '' }) => value = { value };
exports.Select = Select;
onChange = { onChange };
className = {} `
            p-2 border rounded-md
            focus:ring-2 focus:ring-blue-500 focus:border-transparent
            ${className}
        `;
    >
        { options, : .map(option => key = { option, : .value }, value = { option, : .value } >
                { option, : .label }
                < /option>) }
    < /select>;
;
// Tooltip component
const Tooltip = ({ content, children, position = 'top' }) => className = "relative group" >
    { children }
    < div;
exports.Tooltip = Tooltip;
className = {} `
                absolute ${getTooltipPosition(position)}
                hidden group-hover:block
                px-2 py-1 text-sm text-white bg-gray-800 rounded
                whitespace-nowrap
            `;
    >
        { content }
    < /div>
    < /div>;
;
const getTooltipPosition = (position) => {
    switch (position) {
        case 'top': return 'bottom-full left-1/2 -translate-x-1/2 mb-2';
        case 'bottom': return 'top-full left-1/2 -translate-x-1/2 mt-2';
        case 'left': return 'right-full top-1/2 -translate-y-1/2 mr-2';
        case 'right': return 'left-full top-1/2 -translate-y-1/2 ml-2';
    }
};
