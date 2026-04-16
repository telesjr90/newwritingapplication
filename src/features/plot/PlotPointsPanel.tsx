import { usePlot } from '@/features/plot/hooks/usePlot';
import { PlotPoint } from '@/features/plot/types/plot.types';
import { Edit2, Trash2 } from 'lucide-react';
import { FC } from 'react';

interface PlotPointsPanelProps {
  characterId: string;
  onPlotPointSelect: (plotPoint: PlotPoint) => void;
}

export const PlotPointsPanel: FC<PlotPointsPanelProps> = ({ characterId, onPlotPointSelect }) => {
  const { getPlotPointsForCharacter, deletePlotPoint } = usePlot();
  const plotPoints = getPlotPointsForCharacter(characterId);

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h3 className="text-xl font-semibold mb-4">Plot Points</h3>
      <div className="space-y-4">
        {plotPoints.map(plotPoint => {
          const connection = plotPoint.characterConnections.find(
            c => c.characterId === characterId
          );

          return (
            <div
              key={plotPoint.id}
              className="border rounded-lg p-4 hover:border-blue-500 transition-colors"
            >
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-medium">{plotPoint.title}</h4>
                  <p className="text-sm text-gray-600 mt-1">{plotPoint.description}</p>
                  {connection && (
                    <p className="text-sm text-gray-500 mt-2">
                      Impact: {connection.impact > 0 ? '+' : ''}
                      {connection.impact}
                    </p>
                  )}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => onPlotPointSelect(plotPoint)}
                    className="p-2 hover:bg-gray-100 rounded-full"
                  >
                    <Edit2 className="h-4 w-4 text-gray-500" />
                  </button>
                  <button
                    onClick={() => deletePlotPoint(plotPoint.id)}
                    className="p-2 hover:bg-gray-100 rounded-full"
                  >
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </button>
                </div>
              </div>
              <div className="mt-2">
                <div className="h-1 bg-gray-200 rounded-full">
                  <div
                    className="h-full bg-blue-500 rounded-full"
                    style={{ width: `${plotPoint.position}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
