import React, { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import {
  Throughline,
  ThroughlinePoint,
  ThroughlineType,
} from '@/components/editors/types/throughline';

interface ThroughlineEditorProps {
  throughline?: Throughline;
  onSave: (throughline: Throughline) => void;
  onCancel: () => void;
}

const throughlineTypes: ThroughlineType[] = [
  'overall',
  'main',
  'impact',
  'relationship',
  'internal',
];

export const ThroughlineEditor: React.FC<ThroughlineEditorProps> = ({
  throughline,
  onSave,
  onCancel,
}) => {
  const [formData, setFormData] = useState<Throughline>(
    throughline || {
      id: uuidv4(),
      type: 'main',
      title: '',
      description: '',
      points: [],
      characters: [],
    }
  );

  const [newPoint, setNewPoint] = useState<Partial<ThroughlinePoint>>({
    title: '',
    description: '',
    position: 0,
  });

  const handleAddPoint = () => {
    if (newPoint.title && newPoint.description) {
      const point: ThroughlinePoint = {
        id: uuidv4(),
        title: newPoint.title,
        description: newPoint.description,
        position: newPoint.position || 0,
        type: formData.type,
        connections: [],
      };

      setFormData(prev => ({
        ...prev,
        points: [...prev.points, point],
      }));

      setNewPoint({
        title: '',
        description: '',
        position: 0,
      });
    }
  };

  const handleRemovePoint = (pointId: string) => {
    setFormData(prev => ({
      ...prev,
      points: prev.points.filter(p => p.id !== pointId),
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700">Type</label>
        <select
          value={formData.type}
          onChange={e =>
            setFormData({
              ...formData,
              type: e.target.value as ThroughlineType,
            })
          }
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none"
        >
          {throughlineTypes.map(type => (
            <option key={type} value={type}>
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">Title</label>
        <input
          type="text"
          value={formData.title}
          onChange={e => setFormData({ ...formData, title: e.target.value })}
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">
          Description
        </label>
        <textarea
          value={formData.description}
          onChange={e =>
            setFormData({ ...formData, description: e.target.value })
          }
          rows={3}
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none"
        />
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-medium">Points</h3>
        {formData.points.map(point => (
          <div
            key={point.id}
            className="flex items-start justify-between rounded-lg border border-gray-200 p-4"
          >
            <div className="flex-1">
              <h4 className="font-medium">{point.title}</h4>
              <p className="mt-1 text-sm text-gray-600">{point.description}</p>
              <div className="mt-2 text-sm text-gray-500">
                Position: {Math.round(point.position * 100)}%
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleRemovePoint(point.id)}
              className="ml-4 text-red-600 hover:text-red-700"
            >
              Remove
            </button>
          </div>
        ))}

        <div className="rounded-lg border border-gray-200 p-4">
          <h4 className="mb-4 font-medium">Add New Point</h4>
          <div className="space-y-4">
            <input
              type="text"
              value={newPoint.title}
              onChange={e =>
                setNewPoint({ ...newPoint, title: e.target.value })
              }
              placeholder="Point Title"
              className="block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none"
            />
            <textarea
              value={newPoint.description}
              onChange={e =>
                setNewPoint({ ...newPoint, description: e.target.value })
              }
              placeholder="Point Description"
              rows={2}
              className="block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none"
            />
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Position (0-100%)
              </label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={newPoint.position}
                onChange={e =>
                  setNewPoint({
                    ...newPoint,
                    position: parseFloat(e.target.value),
                  })
                }
                className="mt-1 block w-full"
              />
            </div>
            <button
              type="button"
              onClick={handleAddPoint}
              className="w-full rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              Add Point
            </button>
          </div>
        </div>
      </div>

      <div className="flex justify-end space-x-4">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          {throughline ? 'Update' : 'Create'} Throughline
        </button>
      </div>
    </form>
  );
};
