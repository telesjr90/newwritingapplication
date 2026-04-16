import React, { useEffect, useRef } from 'react';
import { BeliefGraphProps } from '../../types';
import { BeliefGraphControls } from '../../utils/BeliefGraphControls';
import { BeliefGraphRenderer } from '../../utils/BeliefGraphRenderer';
import { BeliefGraphZoomPan } from '../../utils/BeliefGraphZoomPan';
import styles from './styles.module.scss';

export const BeliefGraph: React.FC<BeliefGraphProps> = ({
  nodes,
  width = 800,
  height = 600,
  onNodeClick,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<BeliefGraphRenderer | null>(null);
  const controlsRef = useRef<BeliefGraphControls | null>(null);
  const zoomPanRef = useRef<BeliefGraphZoomPan | null>(null);

  useEffect(() => {
    if (!containerRef.current || !nodes.length) {
      return;
    }

    // Initialize renderer
    rendererRef.current = new BeliefGraphRenderer(containerRef.current, {
      width,
      height,
      nodeRadius: 10,
      linkDistance: 100,
      colors: {
        node: '#4a90e2',
        link: '#999',
        text: '#333',
        highlight: '#ff6b6b',
      },
    });

    // Initialize controls
    controlsRef.current = new BeliefGraphControls({
      enableDrag: true,
      enableSelection: true,
      enableHighlight: true,
      enableContextMenu: true,
      dragThreshold: 5,
      selectionMode: 'single',
    });

    // Initialize zoom/pan
    zoomPanRef.current = new BeliefGraphZoomPan(rendererRef.current, {
      minZoom: 0.1,
      maxZoom: 4,
      zoomSpeed: 0.1,
      enableMouseWheelZoom: true,
      enablePinchZoom: true,
      enablePan: true,
      smoothTransition: true,
      transitionDuration: 250,
    });

    // Setup event listeners
    controlsRef.current.addEventListener('nodeSelected', ({ nodeId }) => {
      const node = nodes.find(n => n.id === nodeId);
      if (node) {
        onNodeClick?.(node);
      }
    });

    return () => {
      rendererRef.current?.dispose();
      controlsRef.current?.dispose();
      zoomPanRef.current?.dispose();
    };
  }, []);

  useEffect(() => {
    if (rendererRef.current && nodes.length) {
      rendererRef.current.render(nodes, []);
    }
  }, [nodes]);

  return (
    <div className={styles.container} ref={containerRef}>
      <div className={styles.controls}>
        <button onClick={() => zoomPanRef.current?.zoomIn()} className={styles.controlButton}>
          +
        </button>
        <button onClick={() => zoomPanRef.current?.zoomOut()} className={styles.controlButton}>
          -
        </button>
        <button onClick={() => zoomPanRef.current?.resetZoom()} className={styles.controlButton}>
          Reset
        </button>
      </div>
    </div>
  );
};
