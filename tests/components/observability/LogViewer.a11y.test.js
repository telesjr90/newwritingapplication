"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const react_2 = require("@testing-library/react");
const jest_axe_1 = require("jest-axe");
const user_event_1 = __importDefault(require("@testing-library/user-event"));
const LogViewer_1 = require("../../../components/observability/LogViewer");
const LogTrendChart_1 = require("../../../components/observability/LogTrendChart");
const logging_1 = require("../../../services/logging");
expect.extend(jest_axe_1.toHaveNoViolations);
describe('LogViewer Accessibility', () => {
    it('should have no accessibility violations', async () => {
        const { container } = (0, react_2.render)(<div>
        <LogViewer_1.LogViewer />
        <LogTrendChart_1.LogTrendChart logs={[]} timeRange="1h"/>
      </div>);
        const results = await (0, jest_axe_1.axe)(container);
        expect(results).toHaveNoViolations();
    });
    it('should have proper focus management', async () => {
        const { getByRole } = (0, react_2.render)(<LogViewer_1.LogViewer />);
        const levelSelect = getByRole('combobox', { name: /level/i });
        const searchInput = getByRole('searchbox', { name: /search logs/i });
        expect(document.body).toHaveFocusWithin();
        levelSelect.focus();
        expect(levelSelect).toHaveFocus();
        searchInput.focus();
        expect(searchInput).toHaveFocus();
    });
    it('should have proper ARIA labels', () => {
        const { getAllByRole } = (0, react_2.render)(<LogViewer_1.LogViewer />);
        const buttons = getAllByRole('button');
        buttons.forEach(button => {
            expect(button).toHaveAccessibleName();
        });
    });
    it('should handle keyboard navigation', () => {
        const { getByRole, getAllByRole } = (0, react_2.render)(<LogViewer_1.LogViewer />);
        const logEntries = getAllByRole('listitem');
        logEntries[0].focus();
        // Simulate keyboard navigation
        react_2.fireEvent.keyDown(logEntries[0], { key: 'ArrowDown' });
        expect(logEntries[1]).toHaveFocus();
    });
    describe('Keyboard Navigation', () => {
        it('should support tab navigation through all interactive elements', async () => {
            const { container } = (0, react_2.render)(<LogViewer_1.LogViewer />);
            const user = user_event_1.default.setup();
            const interactiveElements = container.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
            for (const element of Array.from(interactiveElements)) {
                await user.tab();
                expect(element).toHaveFocus();
            }
        });
        it('should support arrow key navigation in log list', async () => {
            const { getAllByRole } = (0, react_2.render)(<LogViewer_1.LogViewer />);
            const user = user_event_1.default.setup();
            const logEntries = getAllByRole('listitem');
            logEntries[0].focus();
            await user.keyboard('[ArrowDown]');
            expect(logEntries[1]).toHaveFocus();
            await user.keyboard('[ArrowUp]');
            expect(logEntries[0]).toHaveFocus();
            await user.keyboard('[End]');
            expect(logEntries[logEntries.length - 1]).toHaveFocus();
            await user.keyboard('[Home]');
            expect(logEntries[0]).toHaveFocus();
        });
    });
    describe('Screen Reader Support', () => {
        it('should have proper ARIA live regions for dynamic content', () => {
            const { container } = (0, react_2.render)(<LogViewer_1.LogViewer />);
            const liveRegions = container.querySelectorAll('[aria-live]');
            expect(liveRegions).toHaveLength(2); // One for errors, one for updates
        });
        it('should announce filter changes', async () => {
            const { getByRole } = (0, react_2.render)(<LogViewer_1.LogViewer />);
            const user = user_event_1.default.setup();
            const levelSelect = getByRole('combobox', { name: /level/i });
            await user.selectOptions(levelSelect, logging_1.LogLevel.ERROR);
            const announcement = document.querySelector('[aria-live="polite"]');
            expect(announcement).toHaveTextContent(/filtered to show error logs/i);
        });
    });
    describe('High Contrast Mode', () => {
        beforeEach(() => {
            // Simulate high contrast mode
            document.documentElement.setAttribute('data-high-contrast', 'true');
        });
        afterEach(() => {
            document.documentElement.removeAttribute('data-high-contrast');
        });
        it('should maintain sufficient contrast in high contrast mode', async () => {
            const { container } = (0, react_2.render)(<LogViewer_1.LogViewer />);
            const results = await (0, jest_axe_1.axe)(container, {
                rules: {
                    'color-contrast': { enabled: true }
                }
            });
            expect(results).toHaveNoViolations();
        });
    });
    describe('Reduced Motion', () => {
        beforeEach(() => {
            // Simulate reduced motion preference
            window.matchMedia = vi.fn().mockImplementation(query => ({
                matches: query === '(prefers-reduced-motion: reduce)',
                media: query,
                onchange: null,
                addListener: vi.fn(),
                removeListener: vi.fn()
            }));
        });
        it('should respect reduced motion preferences', () => {
            const { container } = (0, react_2.render)(<LogViewer_1.LogViewer />);
            const animatedElements = container.querySelectorAll('.animated');
            animatedElements.forEach(element => {
                const styles = window.getComputedStyle(element);
                expect(styles.animation).toBe('none');
                expect(styles.transition).toBe('none');
            });
        });
    });
    describe('Touch Targets', () => {
        it('should have sufficiently sized touch targets', () => {
            const { container } = (0, react_2.render)(<LogViewer_1.LogViewer />);
            const interactiveElements = container.querySelectorAll('button, select, a');
            interactiveElements.forEach(element => {
                const rect = element.getBoundingClientRect();
                const minSize = 44; // WCAG 2.5.5 Target Size (Enhanced)
                expect(rect.width >= minSize || rect.height >= minSize).toBe(true);
            });
        });
    });
    describe('Form Controls', () => {
        it('should have associated labels for all form controls', () => {
            const { container } = (0, react_2.render)(<LogViewer_1.LogViewer />);
            const formControls = container.querySelectorAll('input, select, textarea');
            formControls.forEach(control => {
                expect(control).toHaveAccessibleName();
            });
        });
        it('should indicate required fields', () => {
            const { container } = (0, react_2.render)(<LogViewer_1.LogViewer />);
            const requiredFields = container.querySelectorAll('[aria-required="true"]');
            requiredFields.forEach(field => {
                expect(field).toHaveAttribute('aria-required', 'true');
                expect(field).toHaveAccessibleDescription(/required/i);
            });
        });
    });
});
