import React, { useEffect, useRef } from 'react';
import { EmotionalPoint } from '@/features/visualization/components/charts/services/analysis/contentAnalysis';

interface SentimentProgressionProps {
  emotionalArcs: EmotionalPoint[];
  width?: number;
  height?: number;
}

export const SentimentProgression: React.FC<SentimentProgressionProps> = ({
  emotionalArcs,
  width = 400,
  height = 200
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !emotionalArcs.length) {return;}

    const ctx = canvas.getContext('2d');
    if (!ctx) {return;}

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // Calculate scales
    const padding = 40;
    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2;

    const minPosition = Math.min(...emotionalArcs.map(p => p.position));
    const maxPosition = Math.max(...emotionalArcs.map(p => p.position));
    const minSentiment = Math.min(...emotionalArcs.map(p => p.sentiment));
    const maxSentiment = Math.max(...emotionalArcs.map(p => p.sentiment));

    // Scale functions
    const scaleX = (pos: number) =>
      padding + ((pos - minPosition) / (maxPosition - minPosition)) * chartWidth;
    const scaleY = (sentiment: number) =>
      height - padding - ((sentiment - minSentiment) / (maxSentiment - minSentiment)) * chartHeight;

    // Draw axes
    ctx.beginPath();
    ctx.strokeStyle = getComputedStyle(document.documentElement)
      .getPropertyValue('--border-color').trim();
    ctx.lineWidth = 1;

    // X-axis
    ctx.moveTo(padding, height - padding);
    ctx.lineTo(width - padding, height - padding);

    // Y-axis
    ctx.moveTo(padding, padding);
    ctx.lineTo(padding, height - padding);
    ctx.stroke();

    // Draw grid lines
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = getComputedStyle(document.documentElement)
      .getPropertyValue('--border-color').trim();
    ctx.globalAlpha = 0.3;

    // Horizontal grid lines
    for (let i = 0; i <= 4; i++) {
      const y = padding + (i * chartHeight) / 4;
      ctx.beginPath();
      ctx.moveTo(padding, y);
      ctx.lineTo(width - padding, y);
      ctx.stroke();
    }

    // Vertical grid lines
    for (let i = 0; i <= 4; i++) {
      const x = padding + (i * chartWidth) / 4;
      ctx.beginPath();
      ctx.moveTo(x, padding);
      ctx.lineTo(x, height - padding);
      ctx.stroke();
    }

    ctx.setLineDash([]);
    ctx.globalAlpha = 1;

    // Draw line
    ctx.beginPath();
    ctx.strokeStyle = getComputedStyle(document.documentElement)
      .getPropertyValue('--primary-color').trim();
    ctx.lineWidth = 2;

    emotionalArcs.forEach((point, i) => {
      const x = scaleX(point.position);
      const y = scaleY(point.sentiment);
      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });
    ctx.stroke();

    // Draw points
    emotionalArcs.forEach(point => {
      const x = scaleX(point.position);
      const y = scaleY(point.sentiment);

      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fillStyle = getComputedStyle(document.documentElement)
        .getPropertyValue('--primary-color').trim();
      ctx.fill();

      // Draw tooltip on hover
      if (point.emotion) {
        ctx.fillStyle = getComputedStyle(document.documentElement)
          .getPropertyValue('--text-secondary').trim();
        ctx.font = '12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(point.emotion, x, y - 10);
      }
    });

    // Draw axis labels
    ctx.fillStyle = getComputedStyle(document.documentElement)
      .getPropertyValue('--text-secondary').trim();
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'center';

    // X-axis label
    ctx.fillText('Story Progress', width / 2, height - 10);

    // Y-axis label
    ctx.save();
    ctx.translate(15, height / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('Emotional Intensity', 0, 0);
    ctx.restore();
  }, [emotionalArcs, width, height]);

  return (
    <div className="sentiment-progression">
      <h3>Emotional Arc</h3>
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        style={{ width: '100%', height: 'auto' }}
      />
    </div>
  );
};
