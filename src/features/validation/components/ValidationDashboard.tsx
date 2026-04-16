import React, { useState } from 'react';
import { DramaticaStoryFile } from '../../../integrations/dramatica/types/dramatica.types';
import { ValidationResult } from '../services/validationService';
import { ResultsVisualizer } from './ResultsVisualizer';
import { StructureValidator } from './StructureValidator';

interface ValidationDashboardProps {
  content: string;
  dramaticaFile: DramaticaStoryFile;
}

export const ValidationDashboard: React.FC<ValidationDashboardProps> = ({
  content,
  dramaticaFile
}) => {
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null);
  const [activeTab, setActiveTab] = useState<'validator' | 'visualizer'>('validator');

  const handleValidationComplete = (result: ValidationResult) => {
    setValidationResult(result);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">
          Narrative Structure Validation
        </h1>
        <p className="mt-2 text-sm text-gray-600">
          Validate your story structure against Dramatica theory requirements and best practices
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('validator')}
            className={`
              pb-4 px-1 border-b-2 font-medium text-sm
              ${activeTab === 'validator'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}
            `}
          >
            Validator
          </button>
          <button
            onClick={() => setActiveTab('visualizer')}
            className={`
              pb-4 px-1 border-b-2 font-medium text-sm
              ${activeTab === 'visualizer'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}
            `}
            disabled={!validationResult}
          >
            Results Visualizer
          </button>
        </nav>
      </div>

      {/* Tab Content */}
      <div className="mt-6">
        {activeTab === 'validator' ? (
          <StructureValidator
            content={content}
            dramaticaFile={dramaticaFile}
            onValidationComplete={handleValidationComplete}
          />
        ) : (
          validationResult && (
            <ResultsVisualizer
              validationResult={validationResult}
              dramaticaFile={dramaticaFile}
            />
          )
        )}
      </div>

      {/* Action Panel */}
      <div className="mt-8 bg-gray-50 p-4 rounded-lg border border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-medium text-gray-900">
              Validation Status
            </h3>
            <p className="mt-1 text-sm text-gray-600">
              {validationResult
                ? `Last validated at ${new Date().toLocaleTimeString()}`
                : 'Not validated yet'}
            </p>
          </div>
          {validationResult && (
            <div className="flex items-center space-x-4">
              <span className={`text-sm font-medium ${
                validationResult.isValid ? 'text-green-600' : 'text-yellow-600'
              }`}>
                {validationResult.isValid ? 'Valid' : 'Needs Attention'}
              </span>
              <button
                onClick={() => setActiveTab('visualizer')}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                View Details
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
