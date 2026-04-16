import React, { useEffect, useRef } from 'react';
import { Theme } from '@/features/visualization/components/charts/services/analysis/contentAnalysis';

interface ThemeDistributionProps {
  themes: Theme[];
  width?: number;
  height?: number;
}

export const ThemeDistribution: React.FC<ThemeDistributionProps> = ({
  themes,
  width = 300,
  height = 200
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !themes.length) {return;}

    const ctx = canvas.getContext('2d');
    if (!ctx) {return;}

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // Sort themes by strength
    const sortedThemes = [...themes].sort((a, b) => b.strength - a.strength);
    const totalStrength = sortedThemes.reduce((sum, theme) => sum + theme.strength, 0);

    // Calculate bar dimensions
    const barHeight = Math.min(30, (height - 40) / themes.length);
    const gap = 10;
    const startY = 20;

    // Draw bars
    sortedThemes.forEach((theme, index) => {
      const y = startY + index * (barHeight + gap);
      const barWidth = (theme.strength / totalStrength) * (width - 120);

      // Draw theme name
      ctx.fillStyle = getComputedStyle(document.documentElement)
        .getPropertyValue('--text-primary').trim();
      ctx.font = '12px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(theme.name, 80, y + barHeight / 2 + 4);

      // Draw bar
      const gradient = ctx.createLinearGradient(90, 0, width - 20, 0);
      gradient.addColorStop(0, getComputedStyle(document.documentElement)
        .getPropertyValue('--primary-color').trim());
      gradient.addColorStop(1, getComputedStyle(document.documentElement)
        .getPropertyValue('--bg-secondary').trim());

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.roundRect(90, y, barWidth, barHeight, 4);
      ctx.fill();

      // Draw percentage
      ctx.fillStyle = getComputedStyle(document.documentElement)
        .getPropertyValue('--text-secondary').trim();
      ctx.textAlign = 'left';
      ctx.fillText(
        `${Math.round((theme.strength / totalStrength) * 100)}%`,
        barWidth + 100,
        y + barHeight / 2 + 4
      );
    });
  }, [themes, width, height]);

  return (
    <div className="theme-distribution">
      <h3>Theme Distribution</h3>
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        style={{ width: '100%', height: 'auto' }}
      />
    </div>
  );
};
