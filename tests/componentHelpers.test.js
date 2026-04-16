"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const react_2 = require("@testing-library/react");
const componentHelpers_1 = require("./componentHelpers");
describe('Component Helpers', () => {
    describe('createMockComponent', () => {
        it('creates a component with correct display name', () => {
            const MockComp = (0, componentHelpers_1.createMockComponent)('TestComponent');
            expect(MockComp.displayName).toBe('TestComponent');
        });
        it('renders with correct test ID', () => {
            const MockComp = (0, componentHelpers_1.createMockComponent)('TestComponent');
            (0, react_2.render)(<MockComp>Test Content</MockComp>);
            expect(react_2.screen.getByTestId('mock-testcomponent')).toBeInTheDocument();
        });
        it('passes through props and children', () => {
            const MockComp = (0, componentHelpers_1.createMockComponent)('TestComponent');
            const testClass = 'test-class';
            (0, react_2.render)(<MockComp className={testClass}>
                    <span>Child Content</span>
                </MockComp>);
            const element = react_2.screen.getByTestId('mock-testcomponent');
            expect(element).toHaveClass(testClass);
            expect(element).toHaveTextContent('Child Content');
        });
    });
    describe('mockComponent', () => {
        it('creates and registers mock component', () => {
            const path = '../components/TestComponent';
            const mockComp = (0, componentHelpers_1.mockComponent)(path, 'TestComponent');
            const importedComp = require(path);
            expect(importedComp).toBe(mockComp);
            expect(importedComp.displayName).toBe('TestComponent');
        });
    });
    describe('createTestId', () => {
        it('creates test ID without suffix', () => {
            expect((0, componentHelpers_1.createTestId)('button')).toBe('button');
        });
        it('creates test ID with suffix', () => {
            expect((0, componentHelpers_1.createTestId)('button', 'submit')).toBe('button-submit');
        });
    });
    describe('mockResizeObserver', () => {
        it('mocks ResizeObserver correctly', () => {
            const mock = (0, componentHelpers_1.mockResizeObserver)();
            expect(window.ResizeObserver).toBeDefined();
            expect(mock).toHaveBeenCalled();
            const observer = new window.ResizeObserver(() => { });
            expect(observer.observe).toBeDefined();
            expect(observer.unobserve).toBeDefined();
            expect(observer.disconnect).toBeDefined();
        });
        it('provides working mock methods', () => {
            (0, componentHelpers_1.mockResizeObserver)();
            const observer = new window.ResizeObserver(() => { });
            const element = document.createElement('div');
            expect(() => {
                observer.observe(element);
                observer.unobserve(element);
                observer.disconnect();
            }).not.toThrow();
        });
    });
    describe('mockIntersectionObserver', () => {
        it('mocks IntersectionObserver correctly', () => {
            const mock = (0, componentHelpers_1.mockIntersectionObserver)();
            expect(window.IntersectionObserver).toBeDefined();
            expect(mock).toHaveBeenCalled();
            const observer = new window.IntersectionObserver(() => { });
            expect(observer.observe).toBeDefined();
            expect(observer.unobserve).toBeDefined();
            expect(observer.disconnect).toBeDefined();
        });
        it('provides working mock methods', () => {
            (0, componentHelpers_1.mockIntersectionObserver)();
            const observer = new window.IntersectionObserver(() => { });
            const element = document.createElement('div');
            expect(() => {
                observer.observe(element);
                observer.unobserve(element);
                observer.disconnect();
            }).not.toThrow();
        });
    });
});
