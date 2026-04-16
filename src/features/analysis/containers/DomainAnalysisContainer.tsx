import { PatternList } from '@/design-system/PatternList';
import { BeliefGraph } from '@/features/analysis/components/belief/BeliefGraph';
import { CognitiveMetrics } from '@/features/analysis/components/metrics/CognitiveMetrics';
import { MetricsDisplay } from '@/features/analysis/components/metrics/MetricsDisplay';
import { BiasPatternList } from '@/features/analysis/components/patterns/BiasPatternList';
import { ProcessGraph } from '@/features/analysis/components/process/ProcessGraph';
import { DomainMap } from '@/features/analysis/components/visualization/DomainMap';
import { DomainRelationships } from '@/features/analysis/components/visualization/DomainRelationships';
import { analyzeDomainPatterns } from '@/features/analysis/services/domainPatternDetection';
import {
  BeliefEdge,
  BeliefNode,
  DomainNode,
  DomainPattern,
  ProcessEdge,
  ProcessNode,
} from '@/features/analysis/types/domain';
import { useEffect, useState } from 'react';

interface DomainAnalysisContainerProps {
  initialData?: {
    domains: DomainNode[];
    processes: ProcessNode[];
    processEdges: ProcessEdge[];
    beliefs: BeliefNode[];
    beliefEdges: BeliefEdge[];
  };
  className?: string;
}

export const DomainAnalysisContainer = ({
  initialData,
  className = '',
}: DomainAnalysisContainerProps): JSX.Element => {
  const [domains, setDomains] = useState<DomainNode[]>(initialData?.domains || []);
  const [selectedDomainId, setSelectedDomainId] = useState<string | null>(null);
  const [patterns, setPatterns] = useState<DomainPattern[]>([]);
  const [selectedPatternId, setSelectedPatternId] = useState<string | null>(null);
  const [processes, setProcesses] = useState<ProcessNode[]>(initialData?.processes || []);
  const [processEdges, setProcessEdges] = useState<ProcessEdge[]>(initialData?.processEdges || []);
  const [beliefs, setBeliefs] = useState<BeliefNode[]>(initialData?.beliefs || []);
  const [beliefEdges, setBeliefEdges] = useState<BeliefEdge[]>(initialData?.beliefEdges || []);

  useEffect(() => {
    if (domains.length > 0) {
      const detectedPatterns = analyzeDomainPatterns(domains);
      setPatterns(detectedPatterns);
    }
  }, [domains]);

  const handleDomainSelect = (domainId: string) => {
    setSelectedDomainId(domainId);
    // Clear pattern selection when domain is selected
    setSelectedPatternId(null);
  };

  const handlePatternSelect = (patternId: string) => {
    setSelectedPatternId(patternId);
    // Clear domain selection when pattern is selected
    setSelectedDomainId(null);
  };

  return (
    <div className={`domain-analysis-container ${className}`}>
      <div className="domain-analysis-visualizations">
        <DomainMap
          domains={domains}
          selectedDomainId={selectedDomainId}
          onDomainSelect={handleDomainSelect}
        />
        <DomainRelationships domains={domains} selectedDomainId={selectedDomainId} />
      </div>
      <div className="domain-analysis-patterns">
        <PatternList
          patterns={patterns}
          selectedPatternId={selectedPatternId}
          onPatternSelect={handlePatternSelect}
        />
        <BiasPatternList domains={domains} selectedDomainId={selectedDomainId} />
      </div>
      <div className="domain-analysis-process">
        <ProcessGraph
          processes={processes}
          processEdges={processEdges}
          selectedDomainId={selectedDomainId}
        />
        <BeliefGraph
          beliefs={beliefs}
          beliefEdges={beliefEdges}
          selectedDomainId={selectedDomainId}
        />
      </div>
      <div className="domain-analysis-metrics">
        <MetricsDisplay domains={domains} selectedDomainId={selectedDomainId} />
        <CognitiveMetrics domains={domains} processes={processes} beliefs={beliefs} />
      </div>
    </div>
  );
};
