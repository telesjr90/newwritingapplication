import React, { useEffect, useRef } from 'react';
import { CharacterRelationship } from '@/features/visualization/components/charts/services/analysis/contentAnalysis';

interface CharacterNetworkProps {
  relationships: CharacterRelationship[];
  width?: number;
  height?: number;
}

interface Node {
  id: string;
  name: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
}

interface Link {
  source: Node;
  target: Node;
  strength: number;
}

export const CharacterNetwork: React.FC<CharacterNetworkProps> = ({
  relationships,
  width = 400,
  height = 300
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !relationships.length) {return;}

    const ctx = canvas.getContext('2d');
    if (!ctx) {return;}

    // Create nodes and links from relationships
    const nodes: Node[] = [];
    const nodeMap = new Map<string, Node>();
    const links: Link[] = [];

    relationships.forEach(rel => {
      // Create or get source node
      if (!nodeMap.has(rel.character1)) {
        const node: Node = {
          id: rel.character1,
          name: rel.character1,
          x: Math.random() * width,
          y: Math.random() * height,
          vx: 0,
          vy: 0
        };
        nodes.push(node);
        nodeMap.set(rel.character1, node);
      }

      // Create or get target node
      if (!nodeMap.has(rel.character2)) {
        const node: Node = {
          id: rel.character2,
          name: rel.character2,
          x: Math.random() * width,
          y: Math.random() * height,
          vx: 0,
          vy: 0
        };
        nodes.push(node);
        nodeMap.set(rel.character2, node);
      }

      // Create link
      links.push({
        source: nodeMap.get(rel.character1)!,
        target: nodeMap.get(rel.character2)!,
        strength: rel.strength
      });
    });

    // Force simulation parameters
    const repulsion = 100;
    const springLength = 100;
    const springStrength = 0.1;
    const damping = 0.9;

    function updatePositions() {
      // Apply forces
      nodes.forEach(node1 => {
        nodes.forEach(node2 => {
          if (node1 !== node2) {
            // Repulsion force
            const dx = node2.x - node1.x;
            const dy = node2.y - node1.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            if (distance < 0.1) {return;}

            const force = repulsion / (distance * distance);
            const fx = (dx / distance) * force;
            const fy = (dy / distance) * force;

            node1.vx -= fx;
            node1.vy -= fy;
            node2.vx += fx;
            node2.vy += fy;
          }
        });
      });

      // Spring forces for links
      links.forEach(link => {
        const dx = link.target.x - link.source.x;
        const dy = link.target.y - link.source.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance < 0.1) {return;}

        const force = (distance - springLength) * springStrength * link.strength;
        const fx = (dx / distance) * force;
        const fy = (dy / distance) * force;

        link.source.vx += fx;
        link.source.vy += fy;
        link.target.vx -= fx;
        link.target.vy -= fy;
      });

      // Update positions
      nodes.forEach(node => {
        node.vx *= damping;
        node.vy *= damping;
        node.x += node.vx;
        node.y += node.vy;

        // Keep nodes within bounds
        node.x = Math.max(50, Math.min(width - 50, node.x));
        node.y = Math.max(50, Math.min(height - 50, node.y));
      });
    }

    function draw() {
      // Clear canvas
      ctx.clearRect(0, 0, width, height);

      // Draw links
      links.forEach(link => {
        ctx.beginPath();
        ctx.moveTo(link.source.x, link.source.y);
        ctx.lineTo(link.target.x, link.target.y);
        ctx.strokeStyle = `rgba(var(--primary-color-rgb), ${link.strength})`;
        ctx.lineWidth = link.strength * 3;
        ctx.stroke();
      });

      // Draw nodes
      nodes.forEach(node => {
        ctx.beginPath();
        ctx.arc(node.x, node.y, 10, 0, Math.PI * 2);
        ctx.fillStyle = getComputedStyle(document.documentElement)
          .getPropertyValue('--primary-color').trim();
        ctx.fill();

        ctx.fillStyle = getComputedStyle(document.documentElement)
          .getPropertyValue('--text-primary').trim();
        ctx.font = '12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(node.name, node.x, node.y + 25);
      });
    }

    function animate() {
      updatePositions();
      draw();
      animationRef.current = requestAnimationFrame(animate);
    }

    animate();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [relationships, width, height]);

  return (
    <div className="character-network">
      <h3>Character Relationships</h3>
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        style={{ width: '100%', height: 'auto' }}
      />
    </div>
  );
};
