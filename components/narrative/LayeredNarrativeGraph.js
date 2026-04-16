"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importStar(require("react"));
const d3 = __importStar(require("d3"));
const LayeredNarrativeGraph = ({ plotlines, themes, characterArcs }) => {
    const svgRef = (0, react_1.useRef)(null);
    (0, react_1.useEffect)(() => {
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
                .on("mouseover", function (event, d) {
                d3.select(this).attr("fill", "lightblue");
                svg.append("text")
                    .attr("id", "tooltip")
                    .attr("x", event.pageX)
                    .attr("y", event.pageY)
                    .text(d.title); // Assuming plotlines have a title property
            })
                .on("mouseout", function () {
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
    return (<svg ref={svgRef} width={800} height={400}>
            <text x={10} y={20}>Plotlines</text>
            <text x={10} y={120}>Themes</text>
            <text x={10} y={220}>Character Arcs</text>
        </svg>);
};
exports.default = LayeredNarrativeGraph;
