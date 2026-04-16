import { ErrorBoundary } from '@/components/error/ErrorBoundary';

export const AppRoot = () => (
    <ErrorBoundary>
        <LayeredNarrativeBuilder />
    </ErrorBoundary>
); 