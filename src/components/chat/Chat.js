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
exports.Chat = void 0;
const react_1 = __importStar(require("react"));
const ChatContext_1 = require("././contexts/ChatContext");
const Message_1 = require("./Message");
const ChatInput_1 = require("./ChatInput");
const uuid_1 = require("uuid");
const Chat = () => {
    const { messages, addMessage, updateMessage, isProcessing } = (0, ChatContext_1.useChat)();
    const messagesEndRef = (0, react_1.useRef)(null);
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };
    (0, react_1.useEffect)(() => {
        scrollToBottom();
    }, [messages]);
    const handleSend = (content) => {
        const message = {
            id: (0, uuid_1.v4)(),
            type: 'text',
            content,
            timestamp: new Date(),
            sender: 'user',
            status: 'sent'
        };
        addMessage(message);
    };
    const handleFileUpload = async (file) => {
        const message = {
            id: (0, uuid_1.v4)(),
            type: 'text',
            content: `Uploading file: ${file.name}...`,
            timestamp: new Date(),
            sender: 'user',
            status: 'pending'
        };
        addMessage(message);
        try {
            const text = await file.text();
            updateMessage(message.id, {
                content: text,
                status: 'sent'
            });
        }
        catch (error) {
            updateMessage(message.id, {
                content: `Failed to upload file: ${error.message}`,
                status: 'error'
            });
        }
    };
    return (<div className="flex flex-col h-full">
            <div className="flex-1 overflow-y-auto p-4">
                {messages.map((message) => (<Message_1.Message key={message.id} message={message} onConfirm={(confirmed) => {
                // Handle confirmation
            }} onSuggestionSelect={(suggestion) => {
                // Handle suggestion selection
            }}/>))}
                <div ref={messagesEndRef}/>
            </div>
            
            <ChatInput_1.ChatInput onSend={handleSend} onFileUpload={handleFileUpload} disabled={isProcessing}/>
        </div>);
};
exports.Chat = Chat;
