import React from 'react';
import { DomainPattern } from '@/components/domain/types/domain';
import { AlertTriangle, Info, CheckCircle } from 'lucide-react';

interface DomainPatternListProps {
  patterns: DomainPattern[];
}

export const DomainPatternList: React.FC<DomainPatternListProps> = ({ patterns }) => {
  const getPatternIcon = (type: string, confidence: number) => {
    if (confidence >= 0.8) {
      return <CheckCircle className="w-5 h-5 text-green-500" />;
    }
    if (confidence >= 0.5) {
      return <Info className="w-5 h-5 text-blue-500" />;
    }
    return <AlertTriangle className="w-5 h-5 text-yellow-500" />;
  };

  const getPatternTypeColor = (type: string) => {
    switch (type) {
      case 'architectural':
        return 'bg-blue-100 text-blue-800';
      case 'structural':
        return 'bg-green-100 text-green-800';
      case 'behavioral':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-4">
      {patterns.length === 0 ? (
        <div className="text-gray-500 text-center py-4">
          No domain patterns detected
        </div>
      ) : (
        patterns.map((pattern) => (
          <div
            key={pattern.id}
            className="bg-white rounded-lg shadow p-4"
          >
            <div className="flex items-start space-x-3">
              {getPatternIcon(pattern.type, pattern.confidence)}
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-gray-900">
                    {pattern.name}
                  </h3>
                  <span className={`px-2 py-1 text-xs rounded-full ${getPatternTypeColor(pattern.type)}`}>
                    {pattern.type}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mt-1">
                  {pattern.description}
                </p>
                {pattern.recommendations && (
                  <div className="mt-2">
                    <h4 className="text-sm font-medium text-gray-700">
                      Recommendations:
                    </h4>
                    <ul className="mt-1 list-disc list-inside text-sm text-gray-600">
                      {pattern.recommendations.map((rec, index) => (
                        <li key={index}>{rec}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {pattern.affectedNodes.length > 0 && (
                  <div className="mt-2">
                    <h4 className="text-sm font-medium text-gray-700">
                      Affected Components:
                    </h4>
                    <div className="mt-1 flex flex-wrap gap-2">
                      {pattern.affectedNodes.map((node) => (
                        <span
                          key={node}
                          className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded-full"
                        >
                          {node}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
}; 
