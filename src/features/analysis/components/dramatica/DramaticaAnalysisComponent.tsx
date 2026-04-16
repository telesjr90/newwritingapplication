import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState, AppDispatch } from 'store';
import { performAnalysis } from '@/features/analysis/components/dramatica/features/analysisSlice';
import type { AnalysisResult } from 'types/analysis';

interface DramaticaAnalysisProps {
  onAnalysisComplete?: (result: AnalysisResult) => void;
  onError?: (error: Error) => void;
}

const LoadingSpinner = () => (
  <div className="flex items-center justify-center p-4">
    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
    <span className="ml-2">Loading analysis...</span>
  </div>
);

const ErrorMessage = ({ message }: { message: string }) => (
  <div className="bg-red-50 border border-red-200 rounded-md p-4">
    <h2 className="text-red-800 font-semibold">Error</h2>
    <p className="text-red-600">{message}</p>
  </div>
);

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="bg-white rounded-lg shadow-md p-6 mb-6">
    <h3 className="text-xl font-semibold text-gray-800 mb-4">{title}</h3>
    {children}
  </div>
);

const ListSection = ({ items, color = "blue" }: { items: string[]; color?: string }) => (
  <ul className="space-y-2">
    {items.map((item, index) => (
      <li key={index} className={`border-l-4 border-${color}-500 pl-4 py-2`}>
        {item}
      </li>
    ))}
  </ul>
);

export const DramaticaAnalysisComponent = ({
  onAnalysisComplete,
  onError
}: DramaticaAnalysisProps): React.ReactElement => {
  const dispatch = useDispatch<AppDispatch>();
  const { result, loading, error } = useSelector((state: RootState) => state.analysis);

  useEffect(() => {
    const performInitialAnalysis = async () => {
      try {
        const resultAction = await dispatch(performAnalysis());
        if (performAnalysis.fulfilled.match(resultAction)) {
          onAnalysisComplete?.(resultAction.payload);
        } else if (performAnalysis.rejected.match(resultAction)) {
          onError?.(new Error(resultAction.payload ?? 'Analysis failed'));
        }
      } catch (err) {
        const error = err instanceof Error ? err : new Error('Analysis failed');
        onError?.(error);
      }
    };

    performInitialAnalysis();
  }, [dispatch, onAnalysisComplete, onError]);

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return <ErrorMessage message={error} />;
  }

  if (!result) {
    return null;
  }

  return (
    <div className="max-w-4xl mx-auto py-8">
      <h2 className="text-3xl font-bold text-gray-900 mb-8">Dramatica Analysis Results</h2>

      <Section title="Story Throughlines">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="border-l-4 border-blue-500 pl-4">
            <h4 className="font-semibold text-gray-700">Main Character</h4>
            <p className="mt-2 text-gray-600">{result.throughlines.mainCharacter}</p>
          </div>
          <div className="border-l-4 border-green-500 pl-4">
            <h4 className="font-semibold text-gray-700">Impact Character</h4>
            <p className="mt-2 text-gray-600">{result.throughlines.impactCharacter}</p>
          </div>
          <div className="border-l-4 border-purple-500 pl-4">
            <h4 className="font-semibold text-gray-700">Relationship</h4>
            <p className="mt-2 text-gray-600">{result.throughlines.relationship}</p>
          </div>
          <div className="border-l-4 border-yellow-500 pl-4">
            <h4 className="font-semibold text-gray-700">Overall Story</h4>
            <p className="mt-2 text-gray-600">{result.throughlines.overallStory}</p>
          </div>
        </div>
      </Section>

      <Section title="Themes">
        <div className="mb-4">
          <h4 className="font-semibold text-gray-700">Main Theme</h4>
          <p className="mt-2 text-gray-600">{result.themes.mainTheme}</p>
        </div>
        <div>
          <h4 className="font-semibold text-gray-700">Sub Themes</h4>
          <ListSection items={result.themes.subThemes} color="purple" />
        </div>
      </Section>

      <Section title="Belief System">
        <div className="space-y-6">
          <div>
            <h4 className="font-semibold text-gray-700">Core Belief</h4>
            <p className="mt-2 text-gray-600">{result.beliefs.core}</p>
          </div>
          <div>
            <h4 className="font-semibold text-gray-700">Supporting Beliefs</h4>
            <ListSection items={result.beliefs.supporting} color="green" />
          </div>
          <div>
            <h4 className="font-semibold text-gray-700">Conflicting Beliefs</h4>
            <ListSection items={result.beliefs.conflicting} color="red" />
          </div>
        </div>
      </Section>

      <Section title="Progression">
        <div className="space-y-6">
          <div>
            <h4 className="font-semibold text-gray-700">Current Stage</h4>
            <p className="mt-2 text-gray-600">{result.progression.stage}</p>
          </div>
          <div>
            <h4 className="font-semibold text-gray-700">Next Steps</h4>
            <ListSection items={result.progression.nextSteps} color="blue" />
          </div>
          <div>
            <h4 className="font-semibold text-gray-700">Recommendations</h4>
            <ListSection items={result.progression.recommendations} color="yellow" />
          </div>
        </div>
      </Section>

      <Section title="Analysis">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <h4 className="font-semibold text-gray-700 mb-3">Strengths</h4>
            <ListSection items={result.analysis.strengths} color="green" />
          </div>
          <div>
            <h4 className="font-semibold text-gray-700 mb-3">Weaknesses</h4>
            <ListSection items={result.analysis.weaknesses} color="red" />
          </div>
          <div>
            <h4 className="font-semibold text-gray-700 mb-3">Opportunities</h4>
            <ListSection items={result.analysis.opportunities} color="blue" />
          </div>
        </div>
      </Section>
    </div>
  );
}; 
