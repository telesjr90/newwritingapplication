import React, { useState } from 'react';
import { DramaticaDomainsChart } from '@/features/analysis/components/visualization/DramaticaDomainsChart';

interface DramaticaDomainsVisualizationProps {
  className?: string;
}

export const DramaticaDomainsVisualization: React.FC<DramaticaDomainsVisualizationProps> = ({
  className = ''
}) => {
  const [selectedDomain, setSelectedDomain] = useState<string | null>(null);

  return (
    <div className={`space-y-4 ${className}`}>
      <div className="bg-white rounded-lg shadow-sm p-4">
        <h2 className="text-lg font-semibold mb-2">Dramatica Domains Visualization</h2>
        <p className="text-gray-600 text-sm mb-4">
          This 3D visualization represents the four main domains of Dramatica theory: Universe, Physics, Mind, and Psychology.
          Each domain contains four elements that represent different aspects of storytelling.
        </p>
        <div className="bg-gray-50 rounded-lg">
          <DramaticaDomainsChart width={800} height={600} />
        </div>
      </div>
      
      <div className="bg-white rounded-lg shadow-sm p-4">
        <h3 className="text-md font-semibold mb-2">Instructions</h3>
        <ul className="text-sm text-gray-600 space-y-2">
          <li>• Click and drag to rotate the visualization</li>
          <li>• Use scroll wheel to zoom in/out</li>
          <li>• Right-click and drag to pan</li>
          <li>• Hover over elements to see their names</li>
        </ul>
      </div>

      <div className="bg-white rounded-lg shadow-sm p-4">
        <h3 className="text-md font-semibold mb-2">Domain Descriptions</h3>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <h4 className="font-medium text-blue-600">Universe</h4>
            <p className="text-gray-600">Explores external states and situations</p>
          </div>
          <div>
            <h4 className="font-medium text-blue-600">Physics</h4>
            <p className="text-gray-600">Explores external processes and activities</p>
          </div>
          <div>
            <h4 className="font-medium text-blue-600">Mind</h4>
            <p className="text-gray-600">Explores internal states and fixed attitudes</p>
          </div>
          <div>
            <h4 className="font-medium text-blue-600">Psychology</h4>
            <p className="text-gray-600">Explores internal processes and manipulations</p>
          </div>
        </div>
      </div>
    </div>
  );
}; 