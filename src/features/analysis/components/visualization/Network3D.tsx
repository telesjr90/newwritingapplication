import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { ForceGraph3D } from 'react-force-graph';
import { useTheme, Theme } from '@mui/material';
import { metrics } from '@/features/analysis/components/visualization/monitoring/metrics';

interface Node {
    id: string;
    name: string;
    group: string;
    value: number;
    x?: number;
    y?: number;
    z?: number;
    vx?: number;
    vy?: number;
    vz?: number;
}

interface Link {
    source: string | Node;
    target: string | Node;
    value: number;
    type: string;
}

interface Network3DProps {
    nodes: Node[];
    links: Link[];
    onNodeClick?: (node: Node) => void;
    onLinkClick?: (link: Link) => void;
}

export const Network3D: React.FC<Network3DProps> = ({
    nodes,
    links,
    onNodeClick,
    onLinkClick
}) => {
    const theme = useTheme<Theme>();
    const graphRef = useRef<any>();
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const startTime = performance.now();

        if (graphRef.current) {
            // Configure force simulation
            graphRef.current
                .d3Force('link')
                .distance((link: Link) => 100 / (link.value || 1));

            graphRef.current
                .d3Force('charge')
                .strength(-100);

            // Track render time
            const renderTime = performance.now() - startTime;
            metrics.analysisProcessingTime.observe(
                { type: 'network_3d_render' },
                renderTime / 1000
            );
        }
    }, [nodes, links]);

    const handleNodeClick = (node: Node) => {
        if (onNodeClick) {
            onNodeClick(node);
        }
    };

    const handleLinkClick = (link: Link) => {
        if (onLinkClick) {
            onLinkClick(link);
        }
    };

    const nodeThreeObject = (node: Node): THREE.Object3D => {
        const sprite = new THREE.Sprite(
            new THREE.SpriteMaterial({
                map: new THREE.TextureLoader().load('/assets/node-texture.png'),
                color: getNodeColor(node.group)
            })
        );
        sprite.scale.set(10, 10, 1);
        return sprite;
    };

    const getNodeColor = (group: string): string => {
        const colors: { [key: string]: string } = {
            protagonist: theme.palette.primary.main,
            antagonist: theme.palette.error.main,
            supporting: theme.palette.secondary.main,
            minor: theme.palette.grey[500]
        };
        return colors[group] || theme.palette.grey[500];
    };

    const getLinkColor = (link: Link): string => {
        const colors: { [key: string]: string } = {
            strong: theme.palette.success.main,
            neutral: theme.palette.info.main,
            conflict: theme.palette.error.main
        };
        return colors[link.type] || theme.palette.grey[500];
    };

    return (
        <div
            ref={containerRef}
            style={{
                width: '100%',
                height: '100%',
                position: 'relative'
            }}
        >
            <ForceGraph3D
                ref={graphRef}
                graphData={{ nodes, links }}
                nodeThreeObject={nodeThreeObject}
                nodeLabel="name"
                linkWidth={2}
                linkColor={(link: Link) => getLinkColor(link)}
                onNodeClick={handleNodeClick}
                onLinkClick={handleLinkClick}
                enableNodeDrag={true}
                enableNavigationControls={true}
                showNavInfo={true}
                nodeResolution={32}
                linkResolution={12}
                linkDirectionalParticles={2}
                linkDirectionalParticleWidth={2}
                linkDirectionalParticleSpeed={0.005}
                warmupTicks={100}
                cooldownTicks={50}
                cooldownTime={2000}
            />
        </div>
    );
}; 
