"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.logger = void 0;
exports.logger = {
    error: (message, ...args) => {
        console.error(message, ...args);
    },
    info: (message, ...args) => {
        console.info(message, ...args);
    },
    warn: (message, ...args) => {
        console.warn(message, ...args);
    }
};
