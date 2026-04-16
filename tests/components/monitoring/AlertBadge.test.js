"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
import { describe, it, expect, vi } from 'vitest';
const react_1 = __importDefault(require("react"));
const react_2 = require("@testing-library/react");
const AlertBadge_1 = require("../../../components/monitoring/AlertBadge");

describe('AlertBadge', () => {
    const mockAlert = {
        type: 'alert',
        data: {
            type: 'high_memory',
            severity: 'critical',
            message: 'High memory usage detected'
        },
        timestamp: Date.now(),
        sessionId: 'test-session'
    };
    const mockDismiss = vi.fn();

    it('renders alert with correct severity styling', () => {
        (0, react_2.render)(<AlertBadge_1.AlertBadge alert={mockAlert} onDismiss={mockDismiss}/>);
        const alertElement = react_2.screen.getByText('High memory usage detected')
            .closest('div');
        expect(alertElement).toHaveClass('bg-red-100', 'text-red-800');
    });

    it('calls onDismiss when dismiss button is clicked', () => {
        (0, react_2.render)(<AlertBadge_1.AlertBadge alert={mockAlert} onDismiss={mockDismiss}/>);
        react_2.fireEvent.click(react_2.screen.getByRole('button'));
        expect(mockDismiss).toHaveBeenCalled();
    });

    it('formats timestamp correctly', () => {
        (0, react_2.render)(<AlertBadge_1.AlertBadge alert={mockAlert} onDismiss={mockDismiss}/>);
        expect(react_2.screen.getByText(new Date(mockAlert.timestamp).toLocaleString()))
            .toBeInTheDocument();
    });
});
