"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Message = void 0;
const react_1 = __importDefault(require("react"));
const styles_1 = require("././utils/styles");
const Message = ({ message, onConfirm, onSuggestionSelect }) => {
    const isSystem = message.sender === 'system';
    return (<div className={(0, styles_1.cn)('flex w-full mb-4', isSystem ? 'justify-start' : 'justify-end')}>
            <div className={(0, styles_1.cn)('max-w-[80%] rounded-lg p-4', isSystem
            ? 'bg-white border border-gray-200'
            : 'bg-blue-500 text-white', message.status === 'pending' && 'opacity-70')}>
                {typeof message.content === 'string' ? (<p className="text-sm">{message.content}</p>) : (<AnalysisContent analysis={message.content} onConfirm={onConfirm}/>)}
                
                {message.metadata?.suggestions && (<div className="mt-2 flex flex-wrap gap-2">
                        {message.metadata.suggestions.map((suggestion, index) => (<button key={index} onClick={() => onSuggestionSelect?.(suggestion)} className="text-xs bg-opacity-20 bg-white px-2 py-1 rounded-full
                                         hover:bg-opacity-30 transition-colors">
                                {suggestion}
                            </button>))}
                    </div>)}
                
                <div className="mt-1 text-xs opacity-50">
                    {new Date(message.timestamp).toLocaleTimeString()}
                </div>
            </div>
        </div>);
};
exports.Message = Message;
