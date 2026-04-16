import React, { useState, useCallback } from 'react';
import { DomainNode, DomainPattern, DomainMetrics } from '@/features/analysis/components/types/domain';
import { PatternList } from '@/features/analysis/components/PatternList';
import { MetricsDisplay } from '@/features/analysis/components/MetricsDisplay';
import { DomainMap } from '@/features/analysis/components/visualization/DomainMap';
import { DomainRelationships } from '@/features/analysis/components/visualization/DomainRelationships';

interface DomainAnalysisViewProps {
  domains: DomainNode[];
  patterns: DomainPattern[];
  metrics: DomainMetrics;
}

export const DomainAnalysisView: React.FC<DomainAnalysisViewProps> = ({
  domains,
  patterns,
  metrics
}) => {
  const [selectedDomainId, setSelectedDomainId] = useState<string | null>(null);
  const [selectedPatternId, setSelectedPatternId] = useState<string | null>(null);

  const handleDomainSelect = useCallback((domainId: string) => {
    setSelectedDomainId(domainId);
    setSelectedPatternId(null);
  }, []);

  const handlePatternSelect = useCallback((pattern: DomainPattern) => {
    setSelectedPatternId(pattern.id);
    setSelectedDomainId(null);
  }, []);

  return (
    <div className="flex flex-col space-y-6 p-6">
      <div className="grid grid-cols-3 gap-6">
        {/* Left Column: Patterns and Metrics */}
        <div className="space-y-6">
          <PatternList
            patterns={patterns}
            onPatternSelect={handlePatternSelect}
            selectedPatternId={selectedPatternId}
          />
          <MetricsDisplay metrics={metrics} />
        </div>

        {/* Middle Column: Domain Map */}
        <div className="col-span-2">
          <DomainMap
            domains={domains}
            selectedDomainId={selectedDomainId}
            selectedPatternId={selectedPatternId}
            onDomainSelect={handleDomainSelect}
          />
        </div>
      </div>

      {/* Bottom Row: Domain Relationships */}
      <div className="h-64">
        <DomainRelationships
          domains={domains}
          selectedDomain={selectedDomainId}
        />
      </div>

      {/* Analysis Summary */}
      <div className="bg-white rounded-lg shadow-md p-4">
        <h2 className="text-xl font-semibold mb-4">Analysis Summary</h2>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-gray-600">Total Domains:</span>
            <span className="font-medium">{domains.length}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-gray-600">Detected Patterns:</span>
            <span className="font-medium">{patterns.length}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-gray-600">Overall Health:</span>
            <span className={`font-medium ${metrics.stability >= 0.7 ? 'text-green-600' : 'text-yellow-600'}`}>
              {metrics.stability >= 0.7 ? 'Good' : 'Needs Improvement'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}; 
