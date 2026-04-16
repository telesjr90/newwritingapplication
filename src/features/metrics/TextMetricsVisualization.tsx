import * as d3 from 'd3';
import React, { useEffect, useRef } from 'react';
import type {
  ReadabilityScore,
  StyleMetrics,
} from '@/features/analysis/components/features/analysis/types/text-analysis';
import {
  getChartAriaLabel,
  getKeyboardInstructions,
} from '@/features/analysis/components/features/analysis/utils/accessibility/a11yUtils';
import {
  createColorScale,
  getAccessibleColor,
} from '@/features/analysis/components/features/analysis/utils/visualization/colorUtils';
import { formatMetricValue } from '@/features/analysis/components/features/analysis/utils/visualization/formatUtils';
import '@/features/analysis/components/TextMetricsVisualization.css';

interface TextMetricsVisualizationProps {
  metrics: StyleMetrics;
  readability: ReadabilityScore;
  width?: number;
  height?: number;
}

interface MetricsDataPoint {
  label: string;
  value: number;
  category: 'Count' | 'Percentage';
}

export const TextMetricsVisualization: React.FC<
  TextMetricsVisualizationProps
> = ({ metrics, readability, width = 600, height = 400 }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!svgRef.current || !metrics || !readability) {return;}

    // Clear previous visualization
    d3.select(svgRef.current).selectAll('*').remove();

    const svg = d3
      .select(svgRef.current)
      .attr('width', width)
      .attr('height', height)
      .attr('role', 'img')
      .attr(
        'aria-label',
        getChartAriaLabel('Bar', 6, {
          min: 0,
          max: d3.max(getMetricsData(), d => d.value) || 100,
        })
      );

    const margin = { top: 40, right: 40, bottom: 60, left: 60 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    const g = svg
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Create metrics data for visualization
    function getMetricsData(): MetricsDataPoint[] {
      return [
        { label: 'Word Count', value: metrics.wordCount, category: 'Count' },
        {
          label: 'Sentence Count',
          value: metrics.sentenceCount,
          category: 'Count',
        },
        {
          label: 'Paragraph Count',
          value: metrics.paragraphCount,
          category: 'Count',
        },
        {
          label: 'Vocabulary Diversity',
          value: metrics.vocabularyDiversity * 100,
          category: 'Percentage',
        },
        {
          label: 'Passive Voice',
          value: metrics.linguisticFeatures.passiveVoice * 100,
          category: 'Percentage',
        },
        {
          label: 'Complex Words',
          value: metrics.linguisticFeatures.complexWords * 100,
          category: 'Percentage',
        },
      ];
    }

    const metricsData = getMetricsData();

    // Create scales
    const xScale = d3
      .scaleBand<string>()
      .domain(metricsData.map(d => d.label))
      .range([0, innerWidth])
      .padding(0.2);

    const yScale = d3
      .scaleLinear()
      .domain([0, d3.max(metricsData, d => d.value) || 0])
      .range([innerHeight, 0])
      .nice();

    const colorScale = createColorScale([0, 100], {
      min: '#4299e1',
      max: '#48bb78',
    });

    // Create and style axes
    const xAxis = d3.axisBottom(xScale);
    const yAxis = d3.axisLeft(yScale);

    g.append('g')
      .attr('class', 'x-axis')
      .attr('transform', `translate(0,${innerHeight})`)
      .call(xAxis)
      .selectAll('text')
      .attr('transform', 'rotate(-45)')
      .attr('text-anchor', 'end')
      .attr('dx', '-.8em')
      .attr('dy', '.15em');

    g.append('g').attr('class', 'y-axis').call(yAxis);

    // Create tooltip
    const tooltip = d3
      .select(tooltipRef.current)
      .style('opacity', 0)
      .attr('class', 'metrics-tooltip')
      .attr('role', 'tooltip');

    // Create bars
    g.selectAll('.bar')
      .data<MetricsDataPoint>(metricsData)
      .enter()
      .append('rect')
      .attr('class', 'bar')
      .attr('x', d => xScale(d.label) || 0)
      .attr('y', d => yScale(d.value))
      .attr('width', xScale.bandwidth())
      .attr('height', d => innerHeight - yScale(d.value))
      .attr('fill', d => colorScale(d.value))
      .attr('role', 'graphics-symbol')
      .attr(
        'aria-label',
        d =>
          `${d.label}: ${formatMetricValue(
            d.value,
            d.category === 'Percentage' ? 'percentage' : 'count'
          )}`
      )
      .on('mouseover', (event: MouseEvent, d: MetricsDataPoint) => {
        tooltip.transition().duration(200).style('opacity', 0.9);
        tooltip
          .html(
            `<strong>${d.label}</strong><br/>
             ${formatMetricValue(
               d.value,
               d.category === 'Percentage' ? 'percentage' : 'count'
             )}`
          )
          .style('left', event.pageX + 10 + 'px')
          .style('top', event.pageY - 28 + 'px');
      })
      .on('mouseout', () => {
        tooltip.transition().duration(500).style('opacity', 0);
      });

    // Add title
    svg
      .append('text')
      .attr('x', width / 2)
      .attr('y', margin.top / 2)
      .attr('text-anchor', 'middle')
      .attr('class', 'chart-title')
      .text('Text Metrics Analysis');

    // Add readability score gauge
    const gaugeWidth = 120;
    const gaugeHeight = 120;
    const gaugeX = width - gaugeWidth - margin.right;
    const gaugeY = margin.top;

    const gauge = svg
      .append('g')
      .attr('transform', `translate(${gaugeX},${gaugeY})`)
      .attr('role', 'meter')
      .attr(
        'aria-label',
        `Readability score: ${readability.overallScore.toFixed(0)}`
      );

    const arc = d3
      .arc<void>()
      .innerRadius(gaugeHeight / 2 - 20)
      .outerRadius(gaugeHeight / 2)
      .startAngle(-Math.PI / 2)
      .endAngle(Math.PI / 2);

    gauge
      .append('path')
      .attr('class', 'gauge-background')
      .attr('d', arc())
      .attr('transform', `translate(${gaugeWidth / 2},${gaugeHeight / 2})`);

    const score = readability.overallScore;
    const scoreArc = d3
      .arc<void>()
      .innerRadius(gaugeHeight / 2 - 20)
      .outerRadius(gaugeHeight / 2)
      .startAngle(-Math.PI / 2)
      .endAngle(-Math.PI / 2 + (Math.PI * score) / 100);

    const { backgroundColor, textColor } = getAccessibleColor(score, [0, 100]);

    gauge
      .append('path')
      .attr('class', 'gauge-fill')
      .attr('d', scoreArc())
      .attr('fill', backgroundColor)
      .attr('transform', `translate(${gaugeWidth / 2},${gaugeHeight / 2})`);

    gauge
      .append('text')
      .attr('class', 'gauge-label')
      .attr('x', gaugeWidth / 2)
      .attr('y', gaugeHeight / 2)
      .attr('text-anchor', 'middle')
      .attr('dy', '0.3em')
      .attr('fill', textColor)
      .text(formatMetricValue(score, 'score', { precision: 0 }));

    gauge
      .append('text')
      .attr('class', 'gauge-title')
      .attr('x', gaugeWidth / 2)
      .attr('y', gaugeHeight + 20)
      .attr('text-anchor', 'middle')
      .text('Readability');
  }, [metrics, readability, width, height]);

  return (
    <div
      className="text-metrics-visualization"
      role="region"
      aria-label="Text metrics visualization"
    >
      <div className="sr-only">{getKeyboardInstructions('chart')}</div>
      <svg ref={svgRef}></svg>
      <div ref={tooltipRef} className="tooltip"></div>
    </div>
  );
};
