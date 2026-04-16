import React, { useCallback, useMemo, useState } from 'react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { TextContext } from '@/features/analysis/components/visualization/sentiment/services/analysis/core/TextContext';
import { EmotionMap } from '@/features/analysis/components/visualization/sentiment/services/analysis/nlp/SentimentAnalysis';

interface SentimentVisualizationProps {
  emotions: EmotionMap;
  emotionalArcs: Array<{
    timestamp: number;
    emotions: EmotionMap;
  }>;
  context: TextContext;
  onTimeframeChange?: (start: number, end: number) => void;
}

const emotionColors = {
  joy: '#FFD700',
  sadness: '#4169E1',
  anger: '#FF4500',
  fear: '#800080',
  trust: '#32CD32',
  disgust: '#8B4513',
  anticipation: '#FFA500',
  surprise: '#FF69B4',
};

export const SentimentVisualization: React.FC<SentimentVisualizationProps> = ({
  emotions,
  emotionalArcs,
  context,
  onTimeframeChange,
}) => {
  const [selectedEmotion, setSelectedEmotion] = useState<
    keyof EmotionMap | null
  >(null);
  const [timeRange, setTimeRange] = useState<{ start: number; end: number }>(
    () => {
      const timestamps = emotionalArcs.map(arc => arc.timestamp);
      return {
        start: Math.min(...timestamps),
        end: Math.max(...timestamps),
      };
    }
  );

  const handleEmotionSelect = useCallback((emotion: keyof EmotionMap) => {
    setSelectedEmotion(prevEmotion =>
      prevEmotion === emotion ? null : emotion
    );
  }, []);

  const handleTimeRangeChange = useCallback(
    (start: number, end: number) => {
      setTimeRange({ start, end });
      onTimeframeChange?.(start, end);
    },
    [onTimeframeChange]
  );

  const filteredArcs = useMemo(
    () =>
      emotionalArcs.filter(
        arc =>
          arc.timestamp >= timeRange.start && arc.timestamp <= timeRange.end
      ),
    [emotionalArcs, timeRange]
  );

  const radarData = useMemo(
    () =>
      Object.entries(emotions).map(([emotion, value]) => ({
        emotion,
        value,
        fullMark: 1,
      })),
    [emotions]
  );

  const contextInfo = useMemo(() => {
    const info = [];
    if (context.scene) {
      info.push({
        label: 'Scene',
        value: `${context.scene.type} (Intensity: ${(
          context.scene.intensity * 100
        ).toFixed(0)}%)`,
      });
    }
    if (context.characters?.active) {
      info.push({
        label: 'Characters',
        value: context.characters.active.join(', '),
      });
    }
    if (context.timeframe) {
      info.push({
        label: 'Time',
        value: `${context.timeframe.period}${
          context.timeframe.duration ? ` (${context.timeframe.duration})` : ''
        }`,
      });
    }
    if (context.themes) {
      info.push({
        label: 'Themes',
        value: context.themes.join(', '),
      });
    }
    return info;
  }, [context]);

  return (
    <div className="flex flex-col gap-6 p-4">
      <div className="grid grid-cols-2 gap-4">
        {/* Emotion Radar Chart */}
        <div className="bg-white rounded-lg shadow-md p-4">
          <h3 className="text-lg font-semibold mb-4">
            Current Emotional State
          </h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid />
                <PolarAngleAxis dataKey="emotion" />
                <PolarRadiusAxis domain={[0, 1]} />
                <Radar
                  name="Emotions"
                  dataKey="value"
                  stroke="#8884d8"
                  fill="#8884d8"
                  fillOpacity={0.6}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Context Information */}
        <div className="bg-white rounded-lg shadow-md p-4">
          <h3 className="text-lg font-semibold mb-4">Contextual Analysis</h3>
          <div className="space-y-4">
            {contextInfo.map(({ label, value }) => (
              <div key={label} className="border-b pb-2">
                <span className="font-medium">{label}:</span>
                <span className="ml-2 text-gray-700">{value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Emotional Arc Timeline */}
      <div className="bg-white rounded-lg shadow-md p-4">
        <h3 className="text-lg font-semibold mb-4">Emotional Arc Timeline</h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={filteredArcs}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="timestamp"
                type="number"
                domain={[timeRange.start, timeRange.end]}
                tickFormatter={timestamp =>
                  new Date(timestamp).toLocaleTimeString()
                }
              />
              <YAxis domain={[0, 1]} />
              <Tooltip
                formatter={(value: number, name: string) => [
                  `${(value * 100).toFixed(1)}%`,
                  name,
                ]}
                labelFormatter={label => new Date(label).toLocaleString()}
              />
              <Legend
                onClick={event =>
                  handleEmotionSelect(event.value as keyof EmotionMap)
                }
              />
              {Object.entries(emotionColors).map(([emotion, color]) =>
                !selectedEmotion || selectedEmotion === emotion ? (
                  <Line
                    key={emotion}
                    type="monotone"
                    dataKey={`emotions.${emotion}`}
                    stroke={color}
                    strokeWidth={selectedEmotion === emotion ? 3 : 1}
                    dot={selectedEmotion === emotion}
                  />
                ) : null
              )}
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Timeline Controls */}
        <div className="mt-4 flex items-center gap-4">
          <button
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            onClick={() => {
              const range = timeRange.end - timeRange.start;
              handleTimeRangeChange(
                timeRange.start - range / 2,
                timeRange.end - range / 2
              );
            }}
          >
            ← Earlier
          </button>
          <button
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            onClick={() => {
              handleTimeRangeChange(
                timeRange.start,
                timeRange.start + (timeRange.end - timeRange.start) / 2
              );
            }}
          >
            Zoom In
          </button>
          <button
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            onClick={() => {
              const midpoint = (timeRange.start + timeRange.end) / 2;
              const range = timeRange.end - timeRange.start;
              handleTimeRangeChange(midpoint - range, midpoint + range);
            }}
          >
            Zoom Out
          </button>
          <button
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            onClick={() => {
              const range = timeRange.end - timeRange.start;
              handleTimeRangeChange(
                timeRange.start + range / 2,
                timeRange.end + range / 2
              );
            }}
          >
            Later →
          </button>
        </div>
      </div>
    </div>
  );
};
