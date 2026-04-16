import React from 'react';
import { useCharacterAnalysis } from '@/features/analysis/components/results/hooks/useCharacterAnalysis';
import { useDocumentAnalysis } from '@/features/analysis/components/results/hooks/useDocumentAnalysis';
import { useStyleMetrics } from '@/features/analysis/components/results/hooks/useStyleMetrics';
import { useThemeAnalysis } from '@/features/analysis/components/results/hooks/useThemeAnalysis';
import { AnalysisCategory, AnalysisStatus } from '@/features/analysis/components/results/types/analysis/core';
import { Badge } from '@/features/analysis/components/results/design-system/Badge';
import { Card } from '@/features/analysis/components/results/design-system/Card';
import { Chip } from '@/features/analysis/components/results/design-system/Chip';
import { Skeleton } from '@/design-system/atoms/Skeleton/Skeleton';
import { Column, Table } from '@/features/analysis/components/results/design-system/Table';
import { ErrorBoundary } from '@/features/analysis/components/results/ErrorBoundary';

interface Character {
  id: string;
  name: string;
  type: string;
  mentions: number;
  category: AnalysisCategory.CHARACTER;
  status: AnalysisStatus;
}

interface Theme {
  name: string;
  strength: number;
  category: AnalysisCategory.THEME;
  status: AnalysisStatus;
}

interface StyleMetrics {
  readabilityScores: {
    overall: number;
    fleschKincaid: number;
  };
  sentenceMetrics: {
    averageLength: number;
    complexity: number;
  };
  vocabularyMetrics: {
    diversity: number;
    complexity: number;
  };
}

interface DocumentAnalysis {
  wordCount: number;
  readingTime: number;
  lastAnalyzed: string;
  status: AnalysisStatus;
}

interface UseDocumentAnalysisResult {
  documentAnalysis: DocumentAnalysis | null;
  isLoading: boolean;
  error: Error | null;
}

interface CharacterTableRow {
  id: string;
  name: string;
  type: string;
  mentions: number;
}

interface AnalysisResultsProps {
  documentId: string;
  content: string;
}

const Section: React.FC<{
  title: string;
  children: React.ReactNode;
  className?: string;
  isLoading?: boolean;
  error?: Error | null;
}> = React.memo(({ title, children, className = '', isLoading, error }) => (
  <Card className={`p-4 ${className}`}>
    <h2 className="text-xl font-semibold mb-4">{title}</h2>
    {isLoading ? (
      <Skeleton className="h-32 w-full" />
    ) : error ? (
      <div className="text-red-500" role="alert">
        {error.message}
      </div>
    ) : (
      children
    )}
  </Card>
));

Section.displayName = 'Section';

export const AnalysisResults: React.FC<AnalysisResultsProps> = React.memo(({
  documentId,
  content
}) => {
  const {
    characters,
    isLoading: charactersLoading,
    error: charactersError
  } = useCharacterAnalysis({ documentId, content });

  const {
    themes,
    isLoading: themesLoading,
    error: themesError
  } = useThemeAnalysis({ documentId, content });

  const {
    metrics,
    isLoading: metricsLoading,
    error: metricsError
  } = useStyleMetrics({ documentId, content });

  const {
    documentAnalysis,
    isLoading: documentLoading,
    error: documentError
  } = useDocumentAnalysis({ documentId, content });

  const isAnyLoading = charactersLoading || themesLoading || metricsLoading || documentLoading;

  if (isAnyLoading && !characters.length && !themes?.length && !metrics) {
    return (
      <div className="space-y-8" role="status" aria-busy="true">
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  const characterColumns: Column<CharacterTableRow>[] = [
    {
      key: 'name',
      title: 'Name',
      dataIndex: 'name'
    },
    {
      key: 'type',
      title: 'Type',
      dataIndex: 'type',
      render: (value: string) => (
        <Badge variant="standard" color="primary">
          {value}
        </Badge>
      )
    },
    {
      key: 'mentions',
      title: 'Mentions',
      dataIndex: 'mentions',
      render: (value: number) => value
    }
  ];

  return (
    <ErrorBoundary fallback={<div className="text-red-500">Failed to render analysis results</div>}>
      <div className="space-y-8" role="region" aria-label="Analysis Results">
        <Section
          title="Characters"
          className="overflow-hidden"
          isLoading={charactersLoading}
          error={charactersError}
        >
          {characters.length > 0 ? (
            <Table<CharacterTableRow>
              data={characters.map(char => ({
                id: char.id,
                name: char.name,
                type: char.type,
                mentions: char.mentions
              }))}
              columns={characterColumns}
              aria-label="Characters list"
            />
          ) : (
            <p className="text-gray-500">No characters detected</p>
          )}
        </Section>

        <Section
          title="Themes"
          isLoading={themesLoading}
          error={themesError}
        >
          {themes?.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {themes.map((theme, index) => (
                <Chip
                  key={index}
                  label={`${theme.name} ${Math.round(theme.strength * 100)}%`}
                  color={theme.strength > 0.7 ? 'primary' : 'default'}
                  size="medium"
                />
              ))}
            </div>
          ) : (
            <p className="text-gray-500">No themes detected</p>
          )}
        </Section>

        <Section
          title="Style Metrics"
          isLoading={metricsLoading}
          error={metricsError}
        >
          {metrics ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <Card className="p-3">
                <div className="text-sm text-gray-600">Readability Score</div>
                <div className="text-2xl font-semibold">
                  {metrics.readabilityScores.overall.toFixed(1)}
                </div>
              </Card>
              <Card className="p-3">
                <div className="text-sm text-gray-600">Average Sentence Length</div>
                <div className="text-2xl font-semibold">
                  {metrics.sentenceMetrics.averageLength.toFixed(1)}
                </div>
              </Card>
              <Card className="p-3">
                <div className="text-sm text-gray-600">Vocabulary Diversity</div>
                <div className="text-2xl font-semibold">
                  {metrics.vocabularyMetrics.diversity.toFixed(2)}
                </div>
              </Card>
            </div>
          ) : (
            <p className="text-gray-500">No style metrics available</p>
          )}
        </Section>

        {documentAnalysis && (
          <div className="text-sm text-gray-500 mt-4" aria-label="Analysis metadata">
            <div>Word count: {documentAnalysis.wordCount}</div>
            <div>Reading time: {Math.ceil(documentAnalysis.readingTime)} minutes</div>
            <div>Last analyzed: {new Date(documentAnalysis.lastAnalyzed).toLocaleString()}</div>
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
});

AnalysisResults.displayName = 'AnalysisResults';

