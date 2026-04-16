"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("@testing-library/jest-dom");
require("jest-canvas-mock");
const react_1 = require("@testing-library/react");
const componentHelpers_1 = require("./tests/componentHelpers");
beforeAll(() => {
    (0, componentHelpers_1.mockResizeObserver)();
    (0, componentHelpers_1.mockIntersectionObserver)();
});
afterEach(() => {
    (0, react_1.cleanup)();
    jest.clearAllMocks();
});
