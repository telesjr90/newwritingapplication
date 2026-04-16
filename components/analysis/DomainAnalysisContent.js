"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DomainAnalysisContent = void 0;
const react_1 = __importDefault(require("react"));
const novo_elements_1 = require("novo-elements");
const DomainMetricsChart_1 = require("./DomainMetricsChart");
const DomainPatternList_1 = require("./DomainPatternList");
const DomainRelationshipGraph_1 = require("./DomainRelationshipGraph");
const DomainAnalysisContent = ({ analysis, view, filter, sort, group }) => {
    const [activeTab, setActiveTab] = react_1.default.useState('overview');
    const filteredDomains = react_1.default.useMemo(() => {
        let domains = [...analysis.nodes];
        if (filter && filter !== 'all') {
            domains = domains.filter(d => d.type === filter);
        }
        if (sort) {
            domains.sort((a, b) => {
                switch (sort) {
                    case 'name':
                        return a.name.localeCompare(b.name);
                    case 'stability':
                        return b.attributes.stability - a.attributes.stability;
                    case 'complexity':
                        return a.attributes.complexity - b.attributes.complexity;
                    case 'health':
                        return (b.metrics?.maintainability || 0) - (a.metrics?.maintainability || 0);
                    default:
                        return 0;
                }
            });
        }
        if (group && group !== 'none') {
            // Group domains by the specified property
            return domains.reduce((acc, domain) => {
                const groupKey = domain[group] || 'Other';
                if (!acc[groupKey])
                    acc[groupKey] = [];
                acc[groupKey].push(domain);
                return acc;
            }, {});
        }
        return domains;
    }, [analysis.nodes, filter, sort, group]);
    return (<novo_elements_1.NovoCard>
      <novo_elements_1.NovoTabs value={activeTab} onChange={setActiveTab}>
        <novo_elements_1.NovoTab value="overview" label="Overview">
          <div className="grid grid-cols-2 gap-4 p-4">
            <DomainMetricsChart_1.DomainMetricsChart metrics={analysis.metrics}/>
            <DomainPatternList_1.DomainPatternList patterns={analysis.patterns} antiPatterns={analysis.antiPatterns}/>
          </div>
        </novo_elements_1.NovoTab>
        
        <novo_elements_1.NovoTab value="domains" label="Domains">
          {view === 'grid' && (<novo_elements_1.NovoGrid data={filteredDomains} columns={[
                { field: 'name', header: 'Name' },
                { field: 'type', header: 'Type' },
                {
                    field: 'stability',
                    header: 'Stability',
                    render: (domain) => `${(domain.attributes.stability * 100).toFixed(1)}%`
                },
                {
                    field: 'complexity',
                    header: 'Complexity',
                    render: (domain) => `${(domain.attributes.complexity * 100).toFixed(1)}%`
                }
            ]}/>)}
          
          {view === 'graph' && (<DomainRelationshipGraph_1.DomainRelationshipGraph domains={analysis.nodes} relationships={analysis.relationships || []}/>)}
        </novo_elements_1.NovoTab>

        <novo_elements_1.NovoTab value="metrics" label="Detailed Metrics">
          <div className="p-4">
            <DomainMetricsChart_1.DomainMetricsChart metrics={analysis.metrics} detailed/>
          </div>
        </novo_elements_1.NovoTab>
      </novo_elements_1.NovoTabs>
    </novo_elements_1.NovoCard>);
};
exports.DomainAnalysisContent = DomainAnalysisContent;
