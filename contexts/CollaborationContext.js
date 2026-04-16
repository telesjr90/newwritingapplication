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
exports.CollaborationProvider = CollaborationProvider;
exports.useCollaboration = useCollaboration;
const react_1 = __importStar(require("react"));
const useWebSocket_1 = require("../hooks/useWebSocket");
const AuthContext_1 = require("./AuthContext");
const initialState = {
    users: [],
    activeUsers: new Set(),
    comments: {},
    versions: {},
    currentVersion: null,
    pendingChanges: false
};
function collaborationReducer(state, action) {
    switch (action.type) {
        case 'USER_JOINED':
            return {
                ...state,
                users: [...state.users, action.payload],
                activeUsers: new Set(state.activeUsers).add(action.payload.id)
            };
        case 'USER_LEFT':
            return {
                ...state,
                activeUsers: new Set(Array.from(state.activeUsers).filter(id => id !== action.payload))
            };
        case 'USER_STATUS_CHANGED':
            return {
                ...state,
                users: state.users.map(user => user.id === action.payload.userId
                    ? { ...user, status: action.payload.status }
                    : user)
            };
        case 'ADD_COMMENT':
            const analysisId = action.payload.analysisId;
            return {
                ...state,
                comments: {
                    ...state.comments,
                    [analysisId]: [...(state.comments[analysisId] || []), action.payload]
                }
            };
        // ... other cases
        default:
            return state;
    }
}
const CollaborationContext = (0, react_1.createContext)(undefined);
function CollaborationProvider({ children }) {
    const [state, dispatch] = (0, react_1.useReducer)(collaborationReducer, initialState);
    const { user } = (0, AuthContext_1.useAuth)();
    const { sendMessage, lastMessage } = (0, useWebSocket_1.useWebSocket)();
    (0, react_1.useEffect)(() => {
        if (lastMessage) {
            const data = JSON.parse(lastMessage);
            dispatch(data);
        }
    }, [lastMessage]);
    const value = {
        state,
        addComment: (comment) => {
            const fullComment = {
                ...comment,
                id: crypto.randomUUID(),
                timestamp: new Date(),
                userId: user.id
            };
            dispatch({ type: 'ADD_COMMENT', payload: fullComment });
            sendMessage({
                type: 'ADD_COMMENT',
                payload: fullComment
            });
        },
        // ... other methods
    };
    return (<CollaborationContext.Provider value={value}>
      {children}
    </CollaborationContext.Provider>);
}
function useCollaboration() {
    const context = (0, react_1.useContext)(CollaborationContext);
    if (context === undefined) {
        throw new Error('useCollaboration must be used within a CollaborationProvider');
    }
    return context;
}
