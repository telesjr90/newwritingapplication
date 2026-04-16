import { atom, atomFamily } from 'recoil';
import { AnalysisError, AnalysisProgress, AnalysisResults, NLPServiceStatus } from '@/store/analysis/types';

// Core analysis state atoms
export const analysisStatusAtom = atom<{
  isAnalyzing: boolean;
  lastUpdated: number;
}>({
  key: 'analysisStatus',
  default: {
    isAnalyzing: false,
    lastUpdated: Date.now(),
  },
});

export const analysisProgressAtom = atom<AnalysisProgress>({
  key: 'analysisProgress',
  default: {
    overall: 0,
    stage: 'idle',
    details: '',
  },
});

// NLP Service status atoms
export const nlpServiceStatusFamily = atomFamily<NLPServiceStatus, string>({
  key: 'nlpServiceStatus',
  default: (serviceId) => ({
    id: serviceId,
    status: 'initializing',
    healthy: false,
    lastPing: Date.now(),
    error: null,
  }),
});

// Analysis results atom with versioning
export const analysisResultsAtom = atom<{
  version: number;
  data: AnalysisResults | null;
}>({
  key: 'analysisResults',
  default: {
    version: 0,
    data: null,
  },
});

// Error tracking atom
export const analysisErrorAtom = atom<AnalysisError | null>({
  key: 'analysisError',
  default: null,
});

// Resource monitoring atom
export const resourceMonitorAtom = atom<{
  memoryUsage: number;
  cpuUsage: number;
  lastUpdate: number;
}>({
  key: 'resourceMonitor',
  default: {
    memoryUsage: 0,
    cpuUsage: 0,
    lastUpdate: Date.now(),
  },
});
