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
exports.MonitoringProvider = MonitoringProvider;
exports.useMonitoring = useMonitoring;
const react_1 = __importStar(require("react"));
const initialState = {
    events: [],
    options: {
        enabled: process.env.NODE_ENV === 'development',
        logLevel: 'info',
        maxEvents: 1000
    }
};
const MonitoringContext = (0, react_1.createContext)(undefined);
function monitoringReducer(state, action) {
    switch (action.type) {
        case 'LOG_EVENT':
            const events = [...state.events, action.payload]
                .slice(-state.options.maxEvents);
            return { ...state, events };
        case 'CLEAR_EVENTS':
            return { ...state, events: [] };
        case 'SET_OPTIONS':
            return {
                ...state,
                options: { ...state.options, ...action.payload }
            };
        default:
            return state;
    }
}
function MonitoringProvider({ children }) {
    const [state, dispatch] = (0, react_1.useReducer)(monitoringReducer, initialState);
    const logEvent = (0, react_1.useCallback)((type, data) => {
        if (!state.options.enabled)
            return;
        const event = {
            type,
            timestamp: Date.now(),
            data
        };
        dispatch({ type: 'LOG_EVENT', payload: event });
    }, [state.options.enabled]);
    const clearEvents = (0, react_1.useCallback)(() => {
        dispatch({ type: 'CLEAR_EVENTS' });
    }, []);
    const setOptions = (0, react_1.useCallback)((options) => {
        dispatch({ type: 'SET_OPTIONS', payload: options });
    }, []);
    const value = {
        ...state,
        logEvent,
        clearEvents,
        setOptions
    };
    return (<MonitoringContext.Provider value={value}>
            {children}
        </MonitoringContext.Provider>);
}
function useMonitoring() {
    const context = (0, react_1.useContext)(MonitoringContext);
    if (context === undefined) {
        throw new Error('useMonitoring must be used within a MonitoringProvider');
    }
    return context;
}
