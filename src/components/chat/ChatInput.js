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
exports.ChatInput = void 0;
const react_1 = __importStar(require("react"));
const lucide_react_1 = require("lucide-react");
const ChatInput = ({ onSend, onFileUpload, disabled = false, placeholder = "Type a message..." }) => {
    const [message, setMessage] = (0, react_1.useState)('');
    const textareaRef = (0, react_1.useRef)(null);
    const handleSubmit = (e) => {
        e.preventDefault();
        if (message.trim() && !disabled) {
            onSend(message.trim());
            setMessage('');
        }
    };
    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit(e);
        }
    };
    // Auto-resize textarea
    (0, react_1.useEffect)(() => {
        const textarea = textareaRef.current;
        if (textarea) {
            textarea.style.height = 'auto';
            textarea.style.height = `${textarea.scrollHeight}px`;
        }
    }, [message]);
    return (<form onSubmit={handleSubmit} className="border-t bg-white p-4">
            <div className="flex items-end gap-2">
                {onFileUpload && (<button type="button" className="p-2 text-gray-500 hover:text-gray-700" onClick={() => {
                const input = document.createElement('input');
                input.type = 'file';
                input.accept = '.txt,.md,.doc,.docx';
                input.onchange = (e) => {
                    const file = e.target.files?.[0];
                    if (file)
                        onFileUpload(file);
                };
                input.click();
            }}>
                        <lucide_react_1.Paperclip className="h-5 w-5"/>
                    </button>)}
                
                <textarea ref={textareaRef} value={message} onChange={(e) => setMessage(e.target.value)} onKeyPress={handleKeyPress} placeholder={placeholder} disabled={disabled} className="flex-1 resize-none max-h-32 p-2 border rounded-lg
                             focus:outline-none focus:ring-2 focus:ring-blue-500
                             disabled:opacity-50" rows={1}/>
                
                <button type="submit" disabled={!message.trim() || disabled} className="p-2 text-blue-500 hover:text-blue-700
                             disabled:opacity-50 disabled:cursor-not-allowed">
                    <lucide_react_1.Send className="h-5 w-5"/>
                </button>
            </div>
        </form>);
};
exports.ChatInput = ChatInput;
