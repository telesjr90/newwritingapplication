"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.store = void 0;
const toolkit_1 = require("@reduxjs/toolkit");
const analysisSlice_1 = __importDefault(require("../features/analysisSlice"));
exports.store = (0, toolkit_1.configureStore)({
    reducer: {
        analysis: analysisSlice_1.default,
        // ... other reducers
    },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware({
        serializableCheck: {
            // Ignore certain action types if needed
            ignoredActions: ['analysis/performStandard/pending']
        }
    })
});
