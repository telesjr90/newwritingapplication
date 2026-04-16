import { selector, selectorFamily } from 'recoil';
import { NLPServiceId } from '@/store/analysis/types';
import {
    analysisErrorAtom,
    analysisProgressAtom,
    analysisResultsAtom,
    analysisStatusAtom,
    nlpServiceStatusFamily,
    resourceMonitorAtom,
} from '@/store/analysis/analysisAtoms';

// Overall system health selector
export const systemHealthSelector = selector({
  key: 'systemHealth',
  get: ({ get }) => {
    const nlpServices = ['stanza', 'allennlp', 'flair', 'ollama'] as NLPServiceId[];
    const serviceStatuses = nlpServices.map(id => get(nlpServiceStatusFamily(id)));
    const resourceStatus = get(resourceMonitorAtom);

    const allServicesHealthy = serviceStatuses.every(status => status.healthy);
    const resourcesHealthy = resourceStatus.memoryUsage < 90 && resourceStatus.cpuUsage < 90;

    return {
      healthy: allServicesHealthy && resourcesHealthy,
      services: serviceStatuses,
      resources: resourceStatus,
      lastCheck: Date.now(),
    };
  },
});

// Analysis state selector
export const analysisStateSelector = selector({
  key: 'analysisState',
  get: ({ get }) => {
    const status = get(analysisStatusAtom);
    const progress = get(analysisProgressAtom);
    const results = get(analysisResultsAtom);
    const error = get(analysisErrorAtom);

    return {
      isActive: status.isAnalyzing,
      progress: progress.overall,
      stage: progress.stage,
      hasResults: results.data !== null,
      resultsVersion: results.version,
      error: error,
      lastUpdated: status.lastUpdated,
    };
  },
});

// Service-specific status selector
export const serviceStatusSelector = selectorFamily({
  key: 'serviceStatus',
  get: (serviceId: NLPServiceId) => ({ get }) => {
    const status = get(nlpServiceStatusFamily(serviceId));
    const systemHealth = get(systemHealthSelector);

    return {
      ...status,
      systemHealthy: systemHealth.healthy,
      canProcess: status.healthy && systemHealth.healthy,
    };
  },
});

// Analysis results with metadata selector
export const enrichedResultsSelector = selector({
  key: 'enrichedResults',
  get: ({ get }) => {
    const results = get(analysisResultsAtom);
    const status = get(analysisStatusAtom);
    const systemHealth = get(systemHealthSelector);

    if (!results.data) {return null;}

    return {
      ...results.data,
      metadata: {
        version: results.version,
        timestamp: status.lastUpdated,
        systemHealth: systemHealth.healthy,
      },
    };
  },
});
