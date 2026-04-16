import React from 'react';
const { lazy } = React;

// Analysis Components
export const LazyBeliefSystemAnalysisView = lazy(() => 
  import(/* webpackChunkName: "belief-system-analysis" */ './analysis/BeliefSystemAnalysisView').then(module => ({ 
    default: module.BeliefSystemAnalysisView 
  }))
);

export const LazyPatternAnalysisView = lazy(() => 
  import(/* webpackChunkName: "pattern-analysis" */ './narrative/PatternAnalysisView').then(module => ({ 
    default: module.PatternAnalysisView 
  }))
);

export const LazyImpactAnalysisView = lazy(() => 
  import(/* webpackChunkName: "impact-analysis" */ './analysis/ImpactAnalysisView').then(module => ({ 
    default: module.ImpactAnalysisView 
  }))
);

export const LazyCognitiveAnalysisView = lazy(() => 
  import(/* webpackChunkName: "cognitive-analysis" */ './analysis/CognitiveAnalysisView').then(module => ({ 
    default: module.CognitiveAnalysisView 
  }))
);

export const LazyDomainAnalysisView = lazy(() => 
  import(/* webpackChunkName: "domain-analysis" */ './analysis/DomainAnalysisView').then(module => ({ 
    default: module.DomainAnalysisView 
  }))
);

export const LazyTrendAnalysisView = lazy(() => 
  import(/* webpackChunkName: "trend-analysis" */ './analysis/TrendAnalysisView').then(module => ({ 
    default: module.TrendAnalysisView 
  }))
);

// Tool Components
export const LazyIdeaGenerationTools = lazy(() => 
  import(/* webpackChunkName: "idea-generation" */ './muse/IdeaGenerationTools').then(module => ({ 
    default: module.default 
  }))
);

export const LazyObservabilityDashboard = lazy(() => 
  import(/* webpackChunkName: "observability" */ './observability/ObservabilityDashboard').then(module => ({ 
    default: module.ObservabilityDashboard 
  }))
);

// Common Components
export const LazyVirtualList = lazy(() => 
  import(/* webpackChunkName: "virtual-list" */ './common/VirtualList').then(module => ({ 
    default: module.VirtualList 
  }))
);

// Preload hints
const preloadComponent = (chunkName: string) => {
  const link = document.createElement('link');
  link.rel = 'modulepreload';
  link.href = `/assets/${chunkName}.js`;
  document.head.appendChild(link);
};

// Preload functions for different sections
export const preloadAnalysisSection = () => {
  preloadComponent('belief-system-analysis');
  preloadComponent('pattern-analysis');
  preloadComponent('impact-analysis');
  preloadComponent('cognitive-analysis');
  preloadComponent('domain-analysis');
  preloadComponent('trend-analysis');
};

export const preloadToolsSection = () => {
  preloadComponent('idea-generation');
  preloadComponent('observability');
}; 
