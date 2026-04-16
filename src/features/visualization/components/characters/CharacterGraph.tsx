import React, { useEffect, useRef } from 'react';
import { ForceGraph2D } from 'react-force-graph';
import { useSelector, useDispatch } from 'react-redux';
import { setSelectedCharacter } from '@/features/visualization/components/characters/store/slices/uiSlice';
import { CharacterNode, Relationship } from '@/features/visualization/components/characters/types/analysis';
import { performanceMonitor } from '@/features/visualization/components/characters/performance/monitor';

interface Props {
    characters: CharacterNode[];
    relationships: Relationship[];
    className?: string;
}

const CharacterGraph: React.FC<Props> = ({
    characters,
    relationships,
    className
}) => {
    const dispatch = useDispatch();
    const graphRef = useRef<any>();
    const selectedCharacterId = useSelector(
        (state: any) => state.ui.selectedCharacterId
    );

    useEffect(() => {
        performanceMonitor.startMeasurement('graph-render');
        return () => {
            performanceMonitor.endMeasurement('graph-render');
        };
    }, [characters, relationships]);

    const graphData = {
        nodes: characters.map(char => ({
            id: char.id,
            name: char.name,
            val: char.mentions,
            color: selectedCharacterId === char.id ? '#ff6b6b' : '#4299e1'
        })),
        links: relationships.map(rel => ({
            source: rel.characters[0],
            target: rel.characters[1],
            type: rel.type,
            strength: rel.strength
        }))
    };

    const handleNodeClick = (node: any) => {
        dispatch(setSelectedCharacter(node.id));
    };

    return (
        <div className={className}>
            <ForceGraph2D
                ref={graphRef}
                graphData={graphData}
                nodeLabel="name"
                nodeRelSize={8}
                nodeCanvasObject={(node, ctx, globalScale) => {
                    const label = node.name;
                    const fontSize = 12/globalScale;
                    ctx.font = `${fontSize}px Sans-Serif`;
                    ctx.fillStyle = node.color;
                    ctx.fillText(label, node.x, node.y + 8);
                }}
                linkLabel={link => `${link.type} (${link.strength.toFixed(2)})`}
                linkWidth={link => link.strength * 2}
                linkDirectionalParticles={2}
                linkDirectionalParticleSpeed={0.005}
                onNodeClick={handleNodeClick}
                cooldownTicks={100}
                d3VelocityDecay={0.1}
            />
        </div>
    );
};

export default CharacterGraph; 
