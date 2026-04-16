import React from 'react';
import { DramaticaAnalysisResult } from '../../../analysis/engines/hybrid/components/DramaticaProcessor';
import { ArcVisualizer } from './ArcVisualizer';

interface DramaticaAnalysisDashboardProps {
  analysis: DramaticaAnalysisResult;
}

export const DramaticaAnalysisDashboard: React.FC<DramaticaAnalysisDashboardProps> = ({
  analysis
}) => {
  return (
    <div className="p-6 space-y-6">
      {/* Overall Analysis Summary */}
      <div className="bg-white rounded-lg shadow-md p-4">
        <h2 className="text-xl font-semibold mb-4">Dramatica Analysis Summary</h2>
        <div className="grid grid-cols-2 gap-4">
          <div className="p-3 bg-blue-50 rounded-lg">
            <p className="text-sm text-blue-600 font-medium">Overall Confidence</p>
            <p className="text-2xl font-bold">{(analysis.confidence * 100).toFixed(1)}%</p>
          </div>
          <div className="p-3 bg-purple-50 rounded-lg">
            <p className="text-sm text-purple-600 font-medium">Dramatica Elements Found</p>
            <p className="text-2xl font-bold">
              {analysis.thematicAnalysis.dramaticaQuads.length}
            </p>
          </div>
        </div>
      </div>

      {/* Throughline Analysis */}
      <div className="bg-white rounded-lg shadow-md p-4">
        <h2 className="text-xl font-semibold mb-4">Throughline Analysis</h2>
        <div className="grid grid-cols-2 gap-4">
          {Object.entries(analysis.throughlineAnalysis).map(([key, elements]) => (
            <div key={key} className="p-3 border rounded-lg">
              <h3 className="text-lg font-medium mb-2 capitalize">
                {key.replace(/([A-Z])/g, ' $1').trim()}
              </h3>
              <ul className="space-y-2">
                {elements.map((element, index) => (
                  <li
                    key={index}
                    className="flex items-center justify-between p-2 bg-gray-50 rounded"
                  >
                    <span className="font-medium">{element.content}</span>
                    <div className="flex items-center space-x-2">
                      {element.dramaticaMapping && (
                        <span className="text-sm text-purple-600">
                          {element.dramaticaMapping}
                        </span>
                      )}
                      <span className="text-sm text-gray-500">
                        {(element.confidence * 100).toFixed(0)}%
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Character Analysis */}
      <div className="bg-white rounded-lg shadow-md p-4">
        <h2 className="text-xl font-semibold mb-4">Character Analysis</h2>
        <div className="space-y-6">
          {analysis.characterAnalysis.map((character) => (
            <div key={character.characterId} className="border-t pt-4 first:border-t-0 first:pt-0">
              <h3 className="text-lg font-medium mb-4">
                Character: {character.characterId}
              </h3>
              <ArcVisualizer
                characterAnalysis={character}
                width={700}
                height={300}
                showDramaticaElements={true}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Thematic Analysis */}
      <div className="bg-white rounded-lg shadow-md p-4">
        <h2 className="text-xl font-semibold mb-4">Thematic Analysis</h2>

        {/* Themes */}
        <div className="mb-6">
          <h3 className="text-lg font-medium mb-3">Major Themes</h3>
          <div className="grid grid-cols-2 gap-4">
            {analysis.thematicAnalysis.themes.map((theme, index) => (
              <div
                key={index}
                className="p-3 border rounded-lg flex items-center justify-between"
              >
                <div>
                  <p className="font-medium">{theme.name}</p>
                  {theme.dramaticaMapping && (
                    <p className="text-sm text-purple-600">{theme.dramaticaMapping}</p>
                  )}
                </div>
                <div className="h-2 w-24 bg-gray-200 rounded">
                  <div
                    className="h-full bg-green-500 rounded"
                    style={{ width: `${theme.confidence * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Dramatica Quads */}
        <div>
          <h3 className="text-lg font-medium mb-3">Dramatica Quads</h3>
          <div className="grid grid-cols-2 gap-4">
            {analysis.thematicAnalysis.dramaticaQuads.map((quad, index) => (
              <div key={index} className="p-3 border rounded-lg">
                <p className="font-medium mb-2">{quad.quadType}</p>
                <div className="grid grid-cols-2 gap-2">
                  {quad.elements.map((element, elemIndex) => (
                    <div
                      key={elemIndex}
                      className="p-2 bg-gray-50 rounded text-sm"
                    >
                      {element}
                    </div>
                  ))}
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-sm text-gray-500">
                    Balance: {(quad.balance * 100).toFixed(0)}%
                  </span>
                  <span className="text-sm text-gray-500">
                    Confidence: {(quad.confidence * 100).toFixed(0)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
