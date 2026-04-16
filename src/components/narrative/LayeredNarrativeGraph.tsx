import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';

interface LayeredNarrativeGraphProps {
    plotlines: any[]; // Define the structure for plotlines
    themes: any[]; // Define the structure for themes
    characterArcs: any[]; // Define the structure for character arcs
}

const LayeredNarrativeGraph: React.FC<LayeredNarrativeGraphProps> = ({ plotlines, themes, characterArcs }) => {
    const svgRef = useRef<SVGSVGElement | null>(null);

    useEffect(() => {
        if (svgRef.current) {
            const svg = d3.select(svgRef.current);
            svg.selectAll("*").remove(); // Clear previous content

            // Visualization logic for plotlines
           // Inside the useEffect after appending rectangles for plotlines
svg.append("g")
.selectAll("rect")
.data(plotlines)
.enter()
.append("rect")
.attr("x", (d, i) => i * 100)
.attr("y", 50)
.attr("width", 80)
.attr("height", 20)
.attr("fill", "blue")
.on("mouseover", function(event, d) {
    d3.select(this).attr("fill", "lightblue");
    svg.append("text")
        .attr("id", "tooltip")
        .attr("x", event.pageX)
        .attr("y", event.pageY)
        .text(d.title); // Assuming plotlines have a title property
})
.on("mouseout", function() {
    d3.select(this).attr("fill", "blue");
    svg.select("#tooltip").remove();
});
            // Visualization logic for themes
            svg.append("g")
                .selectAll("circle")
                .data(themes)
                .enter()
                .append("circle")
                .attr("cx", (d, i) => i * 100 + 40)
                .attr("cy", 150)
                .attr("r", 10)
                .attr("fill", "green");

            // Visualization logic for character arcs
            svg.append("g")
                .selectAll("line")
                .data(characterArcs)
                .enter()
                .append("line")
                .attr("x1", (d, i) => i * 100)
                .attr("y1", 250)
                .attr("x2", (d, i) => (i + 1) * 100)
                .attr("y2", 250)
                .attr("stroke", "red")
                .attr("stroke-width", 2);
        }
    }, [plotlines, themes, characterArcs]);

    return (
        <svg ref={svgRef} width={800} height={400}>
            <text x={10} y={20}>Plotlines</text>
            <text x={10} y={120}>Themes</text>
            <text x={10} y={220}>Character Arcs</text>
        </svg>
    );
};

export default LayeredNarrativeGraph; 