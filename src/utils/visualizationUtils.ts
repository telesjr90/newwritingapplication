import { CharacterNode, Relationship, CharacterTrait } from '@/utils/types/analysis';

export const calculateGraphLayout = (
    characters: CharacterNode[],
    relationships: Relationship[]
) => {
    // Calculate node positions using force-directed layout
    const nodes = characters.map(char => ({
        id: char.id,
        x: Math.random() * 1000,
        y: Math.random() * 1000,
        mass: char.mentions
    }));

    const links = relationships.map(rel => ({
        source: nodes.find(n => n.id === rel.characters[0])!,
        target: nodes.find(n => n.id === rel.characters[1])!,
        strength: rel.strength
    }));

    // Simulate forces
    for (let i = 0; i < 100; i++) {
        applyForces(nodes, links);
    }

    return nodes;
};

const applyForces = (
    nodes: any[],
    links: any[]
) => {
    // Repulsive force between nodes
    for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
            const dx = nodes[j].x - nodes[i].x;
            const dy = nodes[j].y - nodes[i].y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance > 0) {
                const force = 1000 / (distance * distance);
                const fx = (dx / distance) * force;
                const fy = (dy / distance) * force;
                
                nodes[i].x -= fx;
                nodes[i].y -= fy;
                nodes[j].x += fx;
                nodes[j].y += fy;
            }
        }
    }

    // Attractive force along links
    for (const link of links) {
        const dx = link.target.x - link.source.x;
        const dy = link.target.y - link.source.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance > 0) {
            const force = (distance - 100) * link.strength * 0.1;
            const fx = (dx / distance) * force;
            const fy = (dy / distance) * force;
            
            link.source.x += fx;
            link.source.y += fy;
            link.target.x -= fx;
            link.target.y -= fy;
        }
    }
};

export const colorizeNodes = (
    characters: CharacterNode[],
    selectedId: string | null
): string[] => {
    return characters.map(char => {
        if (char.id === selectedId) {
            return '#ff6b6b';
        }
        return `hsl(${(char.mentions * 30) % 360}, 70%, 60%)`;
    });
};

export const formatRelationshipLabel = (
    relationship: Relationship,
    characters: CharacterNode[]
): string => {
    const char1 = characters.find(c => c.id === relationship.characters[0])!;
    const char2 = characters.find(c => c.id === relationship.characters[1])!;
    
    return `${char1.name} is ${relationship.type} of ${char2.name}`;
}; 
