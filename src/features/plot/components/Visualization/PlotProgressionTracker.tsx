import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import '@/features/analysis/components/PlotProgressionTracker.css';

export interface Milestone {
    id: string;
    title: string;
    description: string;
    timestamp: number;
    type: 'plot_point' | 'character_moment' | 'world_event' | 'revelation';
    importance: number;
    impact: {
        plot: number;
        character: number;
        world: number;
    };
    relatedElements: {
        characters: string[];
        locations: string[];
        themes: string[];
    };
    status: 'completed' | 'in_progress' | 'upcoming';
}

export interface StoryPhase {
    id: string;
    title: string;
    startTime: number;
    endTime: number;
    type: 'setup' | 'rising_action' | 'climax' | 'falling_action' | 'resolution';
    description: string;
    goals: string[];
    milestones: string[];
    progress: number;
}

interface PlotProgressionTrackerProps {
    milestones: Milestone[];
    phases: StoryPhase[];
    width?: number;
    height?: number;
    onMilestoneClick?: (milestone: Milestone) => void;
    onPhaseClick?: (phase: StoryPhase) => void;
    selectedMilestoneId?: string;
    selectedPhaseId?: string;
    showImpact?: boolean;
}

export const PlotProgressionTracker: React.FC<PlotProgressionTrackerProps> = ({
    milestones,
    phases,
    width = 1000,
    height = 600,
    onMilestoneClick,
    onPhaseClick,
    selectedMilestoneId,
    selectedPhaseId,
    showImpact = true
}) => {
    const svgRef = useRef<SVGSVGElement>(null);
    const tooltipRef = useRef<HTMLDivElement>(null);
    const [selectedMilestone, setSelectedMilestone] = useState<Milestone | null>(null);

    useEffect(() => {
        if (!svgRef.current || !phases.length) {return;}

        // Clear previous visualization
        d3.select(svgRef.current).selectAll('*').remove();

        const margin = { top: 40, right: 100, bottom: 100, left: 100 };
        const innerWidth = width - margin.left - margin.right;
        const innerHeight = height - margin.top - margin.bottom;

        const svg = d3.select(svgRef.current)
            .attr('width', width)
            .attr('height', height);

        // Create zoom behavior
        const zoom = d3.zoom<SVGSVGElement, unknown>()
            .scaleExtent([0.5, 3])
            .extent([[0, 0], [width, height]])
            .on('zoom', (event) => {
                g.attr('transform', event.transform);
            });

        // Apply zoom to SVG
        svg.call(zoom);

        const g = svg.append('g')
            .attr('transform', `translate(${margin.left},${margin.top})`);

        // Create scales
        const xScale = d3.scaleLinear()
            .domain([0, 100])
            .range([0, innerWidth]);

        const yScale = d3.scaleLinear()
            .domain([0, 1])
            .range([innerHeight, 0]);

        // Draw story phases
        phases.forEach(phase => {
            // Draw phase background
            g.append('rect')
                .attr('class', `story-phase ${selectedPhaseId === phase.id ? 'selected' : ''}`)
                .attr('data-testid', 'story-phase')
                .attr('x', xScale(phase.startTime))
                .attr('y', 0)
                .attr('width', xScale(phase.endTime) - xScale(phase.startTime))
                .attr('height', innerHeight)
                .attr('fill', getPhaseColor(phase.type))
                .attr('opacity', 0.1)
                .on('click', () => onPhaseClick?.(phase))
                .on('mouseover', (event) => {
                    const tooltip = d3.select(tooltipRef.current);
                    tooltip.transition()
                        .duration(200)
                        .style('opacity', .9);
                    tooltip.html(`
                        <strong>${phase.title}</strong><br/>
                        Type: ${phase.type.replace('_', ' ')}<br/>
                        Progress: ${(phase.progress * 100).toFixed(0)}%<br/>
                        ${phase.description}<br/><br/>
                        Goals:<br/>
                        ${phase.goals.map(goal => `• ${goal}`).join('<br/>')}
                    `)
                        .style('left', (event.pageX + 10) + 'px')
                        .style('top', (event.pageY - 28) + 'px');
                })
                .on('mouseout', () => {
                    d3.select(tooltipRef.current)
                        .transition()
                        .duration(500)
                        .style('opacity', 0);
                });

            // Add phase label
            g.append('text')
                .attr('class', 'phase-label')
                .attr('x', xScale(phase.startTime + (phase.endTime - phase.startTime) / 2))
                .attr('y', innerHeight + 30)
                .attr('text-anchor', 'middle')
                .text(phase.title);

            // Draw progress indicator
            g.append('rect')
                .attr('class', 'progress-bar')
                .attr('x', xScale(phase.startTime))
                .attr('y', innerHeight - 4)
                .attr('width', (xScale(phase.endTime) - xScale(phase.startTime)) * phase.progress)
                .attr('height', 4)
                .attr('fill', getPhaseColor(phase.type))
                .attr('opacity', 0.8);
        });

        // Draw milestones
        milestones.forEach(milestone => {
            const milestoneGroup = g.append('g')
                .attr('class', `milestone ${selectedMilestoneId === milestone.id ? 'selected' : ''} ${milestone.status}`)
                .attr('data-testid', 'milestone')
                .attr('transform', `translate(${xScale(milestone.timestamp)},${innerHeight / 2})`);

            // Draw milestone marker
            milestoneGroup.append('circle')
                .attr('r', milestone.importance * 10)
                .attr('fill', getMilestoneColor(milestone.type))
                .attr('stroke', '#fff')
                .attr('stroke-width', 2)
                .on('click', () => {
                    setSelectedMilestone(milestone);
                    onMilestoneClick?.(milestone);
                });

            // Add impact visualization if enabled
            if (showImpact) {
                const impactData = [
                    { type: 'plot', value: milestone.impact.plot },
                    { type: 'character', value: milestone.impact.character },
                    { type: 'world', value: milestone.impact.world }
                ];

                const pie = d3.pie<typeof impactData[0]>()
                    .value(d => d.value)
                    .sort(null);

                const arc = d3.arc<d3.PieArcDatum<typeof impactData[0]>>()
                    .innerRadius(milestone.importance * 10 + 2)
                    .outerRadius(milestone.importance * 10 + 6);

                const arcs = pie(impactData);

                milestoneGroup.selectAll('path')
                    .data(arcs)
                    .join('path')
                    .attr('d', arc)
                    .attr('fill', d => getImpactColor(d.data.type))
                    .attr('opacity', 0.8)
                    .attr('data-testid', 'impact-path');
            }

            // Add milestone label
            milestoneGroup.append('text')
                .attr('class', 'milestone-label')
                .attr('y', milestone.importance * 10 + 20)
                .attr('text-anchor', 'middle')
                .text(milestone.title);

            // Add tooltips
            milestoneGroup
                .on('mouseover', (event) => {
                    const tooltip = d3.select(tooltipRef.current);
                    tooltip.transition()
                        .duration(200)
                        .style('opacity', .9);
                    tooltip.html(`
                        <strong>${milestone.title}</strong><br/>
                        ${milestone.description}<br/>
                        Type: ${milestone.type.replace('_', ' ')}<br/>
                        Status: ${milestone.status.replace('_', ' ')}<br/><br/>
                        Impact:<br/>
                        Plot: ${(milestone.impact.plot * 100).toFixed(0)}%<br/>
                        Character: ${(milestone.impact.character * 100).toFixed(0)}%<br/>
                        World: ${(milestone.impact.world * 100).toFixed(0)}%<br/><br/>
                        Related Elements:<br/>
                        Characters: ${milestone.relatedElements.characters.join(', ')}<br/>
                        Locations: ${milestone.relatedElements.locations.join(', ')}<br/>
                        Themes: ${milestone.relatedElements.themes.join(', ')}
                    `)
                        .style('left', (event.pageX + 10) + 'px')
                        .style('top', (event.pageY - 28) + 'px');
                })
                .on('mouseout', () => {
                    d3.select(tooltipRef.current)
                        .transition()
                        .duration(500)
                        .style('opacity', 0);
                });
        });

        // Add axis labels
        g.append('text')
            .attr('class', 'axis-label')
            .attr('x', innerWidth / 2)
            .attr('y', innerHeight + 70)
            .attr('text-anchor', 'middle')
            .text('Story Progress (%)');

    }, [milestones, phases, width, height, onMilestoneClick, onPhaseClick, selectedMilestoneId, selectedPhaseId, showImpact]);

    const getPhaseColor = (type: StoryPhase['type']): string => {
        switch (type) {
            case 'setup':
                return '#4299e1';
            case 'rising_action':
                return '#48bb78';
            case 'climax':
                return '#e53e3e';
            case 'falling_action':
                return '#ed8936';
            case 'resolution':
                return '#805ad5';
            default:
                return '#a0aec0';
        }
    };

    const getMilestoneColor = (type: Milestone['type']): string => {
        switch (type) {
            case 'plot_point':
                return '#4299e1';
            case 'character_moment':
                return '#48bb78';
            case 'world_event':
                return '#ed8936';
            case 'revelation':
                return '#805ad5';
            default:
                return '#a0aec0';
        }
    };

    const getImpactColor = (type: string): string => {
        switch (type) {
            case 'plot':
                return '#4299e1';
            case 'character':
                return '#48bb78';
            case 'world':
                return '#ed8936';
            default:
                return '#a0aec0';
        }
    };

    return (
        <div className="plot-progression-tracker" data-testid="plot-progression-tracker">
            <svg ref={svgRef}></svg>
            <div ref={tooltipRef} className="tooltip" data-testid="tooltip"></div>
        </div>
    );
}; 