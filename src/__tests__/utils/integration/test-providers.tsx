import React from 'react';
import { AnalysisProvider } from '../../contexts/AnalysisContext';

interface TestProvidersProps {
    children: React.ReactNode;
}

export const TestProviders = ({ children }: TestProvidersProps): JSX.Element => {
    return (
        <AnalysisProvider>
            {children}
        </AnalysisProvider>
    );
}; 