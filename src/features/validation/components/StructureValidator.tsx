import React, { useEffect, useState } from 'react';
import { DramaticaStoryFile } from '../../../integrations/dramatica/types/dramatica.types';
import { ValidationResult, ValidationService } from '../services/validationService';

interface StructureValidatorProps {
  content: string;
  dramaticaFile: DramaticaStoryFile;
  onValidationComplete?: (result: ValidationResult) => void;
}

export const StructureValidator: React.FC<StructureValidatorProps> = ({
  content,
  dramaticaFile,
  onValidationComplete
}) => {
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validationService = new ValidationService();

  useEffect(() => {
    const validateStructure = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const result = await validationService.validateNarrativeStructure(
          content,
          dramaticaFile
        );
        setValidationResult(result);
        onValidationComplete?.(result);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Validation failed');
      } finally {
        setIsLoading(false);
      }
    };

    validateStructure();
  }, [content, dramaticaFile]);

  if (isLoading) {
    return (
      <div className="p-4">
        <div className="flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500" />
          <span className="ml-2 text-gray-600">Validating structure...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
        <h3 className="text-red-700 font-medium">Validation Error</h3>
        <p className="text-red-600 mt-1">{error}</p>
      </div>
    );
  }

  if (!validationResult) {
    return null;
  }

  return (
    <div className="space-y-6">
      {/* Overall Status */}
      <div className={`p-4 rounded-lg ${
        validationResult.isValid ? 'bg-green-50 border-green-200' : 'bg-yellow-50 border-yellow-200'
      } border`}>
        <h3 className={`font-medium ${
          validationResult.isValid ? 'text-green-700' : 'text-yellow-700'
        }`}>
          Structure Validation Status
        </h3>
        <p className={`mt-1 ${
          validationResult.isValid ? 'text-green-600' : 'text-yellow-600'
        }`}>
          {validationResult.isValid
            ? 'Story structure meets Dramatica requirements'
            : 'Story structure needs attention'}
        </p>
      </div>

      {/* Metrics */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <h3 className="px-4 py-3 border-b border-gray-200 font-medium">
          Validation Metrics
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4">
          <MetricCard
            label="Throughline Completeness"
            value={validationResult.metrics.throughlineCompleteness}
          />
          <MetricCard
            label="Character Development"
            value={validationResult.metrics.characterDevelopment}
          />
          <MetricCard
            label="Thematic Coherence"
            value={validationResult.metrics.thematicCoherence}
          />
          <MetricCard
            label="Plot Progression"
            value={validationResult.metrics.plotProgression}
          />
        </div>
        <div className="px-4 py-3 bg-gray-50 border-t border-gray-200">
          <div className="flex items-center justify-between">
            <span className="font-medium">Overall Score</span>
            <span className="text-lg font-semibold">
              {(validationResult.metrics.overallScore * 100).toFixed(1)}%
            </span>
          </div>
        </div>
      </div>

      {/* Issues */}
      <div className="space-y-4">
        <IssueList
          title="Structural Issues"
          issues={validationResult.structuralIssues}
        />
        <IssueList
          title="Dramatica Issues"
          issues={validationResult.dramaticaIssues}
        />
      </div>
    </div>
  );
};

interface MetricCardProps {
  label: string;
  value: number;
}

const MetricCard: React.FC<MetricCardProps> = ({ label, value }) => (
  <div className="p-3 bg-gray-50 rounded-lg">
    <div className="text-sm text-gray-600">{label}</div>
    <div className="mt-1 text-lg font-semibold">
      {(value * 100).toFixed(1)}%
    </div>
    <div className="mt-2 h-2 bg-gray-200 rounded-full">
      <div
        className="h-full bg-blue-500 rounded-full"
        style={{ width: `${value * 100}%` }}
      />
    </div>
  </div>
);

interface IssueListProps {
  title: string;
  issues: ValidationResult['structuralIssues'] | ValidationResult['dramaticaIssues'];
}

const IssueList: React.FC<IssueListProps> = ({ title, issues }) => {
  if (issues.length === 0) {
    return null;
  }

  const getIssueColor = (type: 'error' | 'warning' | 'info') => {
    switch (type) {
      case 'error':
        return 'text-red-600 bg-red-50 border-red-200';
      case 'warning':
        return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'info':
        return 'text-blue-600 bg-blue-50 border-blue-200';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <h3 className="px-4 py-3 border-b border-gray-200 font-medium">
        {title}
      </h3>
      <div className="divide-y divide-gray-200">
        {issues.map((issue, index) => (
          <div key={index} className="p-4">
            <div className="flex items-start">
              <div className={`px-2 py-1 text-sm rounded-md ${getIssueColor(issue.type)}`}>
                {issue.type.toUpperCase()}
              </div>
              <div className="ml-3">
                <h4 className="font-medium">{issue.message}</h4>
                <p className="mt-1 text-sm text-gray-600">
                  Location: {issue.location}
                </p>
                {issue.suggestion && (
                  <p className="mt-2 text-sm text-gray-700">
                    Suggestion: {issue.suggestion}
                  </p>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
