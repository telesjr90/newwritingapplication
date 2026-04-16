"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppRoot = void 0;
const ErrorBoundary_1 = require("./ErrorBoundary");
const AppRoot = () => (<ErrorBoundary_1.ErrorBoundary>
        <LayeredNarrativeBuilder />
    </ErrorBoundary_1.ErrorBoundary>);
exports.AppRoot = AppRoot;
