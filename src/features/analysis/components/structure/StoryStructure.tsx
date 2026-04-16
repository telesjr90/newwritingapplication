import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';

interface Scene {
  id: string;
  title: string;
  type: 'setup' | 'catalyst' | 'development' | 'climax' | 'resolution';
  intensity: number;
  characters: string[];
  themes: string[];
}

interface Act {
  name: string;
  scenes: Scene[];
}

interface PlotPoint {
  id: string;
  name: string;
  position: number;
  description: string;
}

interface StoryStructureData {
  acts: Act[];
  plotPoints: PlotPoint[];
}

interface StoryStructureProps {
  structure: StoryStructureData;
  onSelectScene?: (scene: Scene) => void;
}

export const StoryStructure: React.FC<StoryStructureProps> = ({
  structure,
  onSelectScene
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [showIntensity, setShowIntensity] = useState(false);
  const [characterFilter, setCharacterFilter] = useState('');
  const [themeFilter, setThemeFilter] = useState('');
  const [zoom, setZoom] = useState(1);
  const [hoveredScene, setHoveredScene] = useState<Scene | null>(null);
  const [hoveredPlotPoint, setHoveredPlotPoint] = useState<PlotPoint | null>(null);

  useEffect(() => {
    if (!svgRef.current) {return;}

    const width = 1000;
    const height = 500;
    const margin = { top: 40, right: 80, bottom: 40, left: 80 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const g = svg.append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Filter scenes based on character and theme
    const filteredScenes = structure.acts.flatMap(act =>
      act.scenes.filter(scene =>
        (!characterFilter || scene.characters.some(c =>
          c.toLowerCase().includes(characterFilter.toLowerCase()))) &&
        (!themeFilter || scene.themes.some(t =>
          t.toLowerCase().includes(themeFilter.toLowerCase())))
      )
    );

    // Calculate scene positions
    const sceneWidth = innerWidth / filteredScenes.length;
    const actColors = d3.scaleOrdinal(d3.schemeCategory10);

    // Draw acts
    structure.acts.forEach((act, actIndex) => {
      const actStart = filteredScenes.findIndex(scene =>
        act.scenes.some(s => s.id === scene.id)
      );
      const actEnd = filteredScenes.findIndex(scene =>
        act.scenes[act.scenes.length - 1].id === scene.id
      );

      if (actStart !== -1 && actEnd !== -1) {
        // Draw act background
        g.append('rect')
          .attr('x', actStart * sceneWidth)
          .attr('y', 0)
          .attr('width', (actEnd - actStart + 1) * sceneWidth)
          .attr('height', innerHeight)
          .attr('fill', actColors(actIndex.toString()))
          .attr('opacity', 0.1);

        // Draw act label
        g.append('text')
          .attr('x', (actStart * sceneWidth + actEnd * sceneWidth) / 2)
          .attr('y', -10)
          .attr('text-anchor', 'middle')
          .text(act.name);
      }
    });

    // Draw scenes
    filteredScenes.forEach((scene, i) => {
      const sceneGroup = g.append('g')
        .attr('transform', `translate(${i * sceneWidth},0)`)
        .attr('data-testid', `scene-${scene.id}`)
        .style('cursor', 'pointer')
        .on('mouseenter', () => setHoveredScene(scene))
        .on('mouseleave', () => setHoveredScene(null))
        .on('click', () => onSelectScene && onSelectScene(scene));

      // Draw scene rectangle
      sceneGroup.append('rect')
        .attr('x', 2)
        .attr('y', showIntensity ? innerHeight * (1 - scene.intensity) : 0)
        .attr('width', sceneWidth - 4)
        .attr('height', showIntensity ? innerHeight * scene.intensity : innerHeight)
        .attr('fill', d3.schemeCategory10[
          ['setup', 'catalyst', 'development', 'climax', 'resolution']
            .indexOf(scene.type)
        ])
        .attr('opacity', 0.7);

      // Draw scene title
      sceneGroup.append('text')
        .attr('x', sceneWidth / 2)
        .attr('y', innerHeight + 20)
        .attr('text-anchor', 'middle')
        .attr('transform', 'rotate(-45)')
        .text(scene.title);
    });

    // Draw plot points
    structure.plotPoints.forEach(point => {
      const pointGroup = g.append('g')
        .attr('transform', `translate(${point.position * innerWidth},0)`)
        .attr('data-testid', `plot-point-${point.id}`)
        .style('cursor', 'pointer')
        .on('mouseenter', () => setHoveredPlotPoint(point))
        .on('mouseleave', () => setHoveredPlotPoint(null));

      // Draw plot point line
      pointGroup.append('line')
        .attr('y1', 0)
        .attr('y2', innerHeight)
        .attr('stroke', '#000')
        .attr('stroke-width', 2)
        .attr('stroke-dasharray', '4,4');

      // Draw plot point label
      pointGroup.append('text')
        .attr('y', -10)
        .attr('text-anchor', 'middle')
        .text(point.name);
    });

    // Update data attributes for testing
    svg
      .attr('data-testid', 'structure-chart')
      .attr('data-show-intensity', showIntensity.toString())
      .attr('data-zoom-level', zoom.toString());

  }, [structure, showIntensity, characterFilter, themeFilter, zoom, onSelectScene]);

  return (
    <div className="story-structure">
      <div className="controls">
        <div className="toggles">
          <label>
            <input
              type="checkbox"
              checked={showIntensity}
              onChange={e => setShowIntensity(e.target.checked)}
            />
            Show Intensity
          </label>
        </div>
        <div className="filters">
          <input
            type="text"
            value={characterFilter}
            onChange={e => setCharacterFilter(e.target.value)}
            placeholder="Filter by character..."
          />
          <input
            type="text"
            value={themeFilter}
            onChange={e => setThemeFilter(e.target.value)}
            placeholder="Filter by theme..."
          />
        </div>
        <div className="zoom-controls">
          <button onClick={() => setZoom(Math.min(zoom + 0.2, 2))}>
            Zoom In
          </button>
          <button onClick={() => setZoom(Math.max(zoom - 0.2, 0.5))}>
            Zoom Out
          </button>
        </div>
      </div>

      <svg
        ref={svgRef}
        width="1000"
        height="500"
        style={{ transform: `scale(${zoom})` }}
      />

      {hoveredScene && (
        <div className="scene-tooltip">
          <h4>{hoveredScene.title}</h4>
          <p>Type: {hoveredScene.type}</p>
          <p>Intensity: {hoveredScene.intensity}</p>
          <p>Characters: {hoveredScene.characters.join(', ')}</p>
          <p>Themes: {hoveredScene.themes.join(', ')}</p>
        </div>
      )}

      {hoveredPlotPoint && (
        <div className="plot-point-tooltip">
          <h4>{hoveredPlotPoint.name}</h4>
          <p>{hoveredPlotPoint.description}</p>
        </div>
      )}
    </div>
  );
}; 