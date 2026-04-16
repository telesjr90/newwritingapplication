import { usePlot } from '@/features/plot/hooks/usePlot';
import { PlotPoint } from '@/features/plot/types/plot.types';
import { X } from 'lucide-react';
import { FC, useEffect, useState } from 'react';

interface PlotPointModalProps {
  isOpen: boolean;
  onClose: () => void;
  plotPoint?: PlotPoint;
  characterId: string;
}

const defaultPlotPoint: Omit<PlotPoint, 'id'> = {
  title: '',
  description: '',
  position: 0,
  impact: 3,
  type: 'minor',
  characterConnections: [],
};

export const PlotPointModal: FC<PlotPointModalProps> = ({
  isOpen,
  onClose,
  plotPoint,
  characterId,
}) => {
  const { addPlotPoint, updatePlotPoint } = usePlot();
  const [formData, setFormData] = useState<Omit<PlotPoint, 'id'>>(defaultPlotPoint);

  useEffect(() => {
    if (plotPoint) {
      setFormData(plotPoint);
    } else {
      setFormData({
        ...defaultPlotPoint,
        characterConnections: [
          {
            characterId,
            impact: 0,
            description: '',
          },
        ],
      });
    }
  }, [plotPoint, characterId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (plotPoint) {
      updatePlotPoint(plotPoint.id, { ...plotPoint, ...formData });
    } else {
      addPlotPoint({
        ...formData,
        id: crypto.randomUUID(),
      });
    }
    onClose();
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
      <div className="bg-white rounded-lg p-6 w-full max-w-2xl">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">
            {plotPoint ? 'Edit Plot Point' : 'Create Plot Point'}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Title</label>
            <input
              type="text"
              value={formData.title}
              onChange={e => setFormData(prev => ({ ...prev, title: e.target.value }))}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Description</label>
            <textarea
              value={formData.description}
              onChange={e => setFormData(prev => ({ ...prev, description: e.target.value }))}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
              rows={3}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Position</label>
              <div className="mt-1 flex items-center gap-2">
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={formData.position}
                  onChange={e =>
                    setFormData(prev => ({
                      ...prev,
                      position: Number(e.target.value),
                    }))
                  }
                  className="flex-1"
                />
                <span className="text-sm text-gray-500">{formData.position}%</span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Type</label>
              <select
                value={formData.type}
                onChange={e =>
                  setFormData(prev => ({
                    ...prev,
                    type: e.target.value as PlotPoint['type'],
                  }))
                }
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
              >
                <option value="major">Major</option>
                <option value="minor">Minor</option>
                <option value="background">Background</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Impact on Character</label>
            <div className="mt-1 grid grid-cols-2 gap-4">
              <input
                type="range"
                min="-5"
                max="5"
                value={formData.characterConnections[0]?.impact ?? 0}
                onChange={e =>
                  setFormData(prev => ({
                    ...prev,
                    characterConnections: [
                      {
                        characterId,
                        impact: Number(e.target.value),
                        description: prev.characterConnections[0]?.description ?? '',
                      },
                    ],
                  }))
                }
                className="flex-1"
              />
              <span className="text-sm text-gray-500">
                Impact: {formData.characterConnections[0]?.impact ?? 0}
              </span>
            </div>
            <textarea
              value={formData.characterConnections[0]?.description ?? ''}
              onChange={e =>
                setFormData(prev => ({
                  ...prev,
                  characterConnections: [
                    {
                      characterId,
                      impact: prev.characterConnections[0]?.impact ?? 0,
                      description: e.target.value,
                    },
                  ],
                }))
              }
              placeholder="How does this affect the character?"
              className="mt-2 block w-full rounded-md border-gray-300 shadow-sm"
              rows={2}
            />
          </div>

          <div className="flex justify-end gap-2 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-md"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
            >
              {plotPoint ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
