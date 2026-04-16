import React from 'react';
import { render } from '@testing-library/react';
import { NarrativeProvider } from '../contexts/NarrativeContext';

interface WrapperProps {
    children: React.ReactNode;
    initialState?: any;
}

export const renderWithProviders = (
    ui: React.ReactElement,
    { initialState, ...renderOptions }: { initialState?: any } & Parameters<typeof render>[1] = {}
) => {
    const Wrapper = ({ children }: WrapperProps) => (
        <NarrativeProvider initialState={initialState}>
            {children}
        </NarrativeProvider>
    );

    return {
        ...render(ui, { wrapper: Wrapper, ...renderOptions })
    };
};

export const createMockComponent = (displayName: string) => {
    const component = ({ children, ...props }: any) => (
        <div data-testid={`mock-${displayName.toLowerCase()}`} {...props}>
            {children}
        </div>
    );
    component.displayName = displayName;
    return component;
};

export const mockComponent = (path: string, displayName: string) => {
    const mockComp = createMockComponent(displayName);
    jest.mock(path, () => mockComp);
    return mockComp;
};

export const createTestId = (name: string, suffix?: string) => 
    suffix ? `${name}-${suffix}` : name;

export const mockResizeObserver = () => {
    const ResizeObserverMock = jest.fn(() => ({
        observe: jest.fn(),
        unobserve: jest.fn(),
        disconnect: jest.fn(),
    }));

    window.ResizeObserver = ResizeObserverMock;
    return ResizeObserverMock;
};

export const mockIntersectionObserver = () => {
    const IntersectionObserverMock = jest.fn(() => ({
        observe: jest.fn(),
        unobserve: jest.fn(),
        disconnect: jest.fn(),
    }));

    window.IntersectionObserver = IntersectionObserverMock;
    return IntersectionObserverMock;
}; 