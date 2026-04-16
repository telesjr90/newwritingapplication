import React, { useCallback, useRef, useState } from 'react';
import type { ChartInteractionsProps } from '@/features/analysis/components/visualization/types/chart';
import type { ChartWheelEvent, ChartMouseEvent } from '@/features/analysis/components/visualization/types/events';

export const ChartInteractions = ({
  children,
  onZoomChange,
  onPanChange,
  onSelectionChange
}: ChartInteractionsProps) => {
  const chartRef = useRef<any>(null);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [selectionStart, setSelectionStart] = useState<number | null>(null);

  const handleWheel = useCallback((e: ChartWheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    const newZoom = Math.max(0.5, Math.min(3, zoomLevel * delta));
    setZoomLevel(newZoom);
    onZoomChange?.(newZoom);
  }, [zoomLevel, onZoomChange]);

  const handleMouseDown = useCallback((e: ChartMouseEvent) => {
    if (e.button === 0) { // Left click
      setIsPanning(true);
      setPanStart({ x: e.clientX, y: e.clientY });
      setSelectionStart(e.nativeEvent.offsetX);
    }
  }, []);

  const handleMouseMove = useCallback((e: ChartMouseEvent) => {
    if (isPanning) {
      const deltaX = e.clientX - panStart.x;
      const deltaY = e.clientY - panStart.y;
      onPanChange?.({ x: deltaX, y: deltaY });
      setPanStart({ x: e.clientX, y: e.clientY });
    }

    if (selectionStart !== null) {
      const currentX = e.nativeEvent.offsetX;
      onSelectionChange?.({
        start: Math.min(selectionStart, currentX),
        end: Math.max(selectionStart, currentX)
      });
    }
  }, [isPanning, panStart, selectionStart, onPanChange, onSelectionChange]);

  const handleMouseUp = useCallback(() => {
    setIsPanning(false);
    setSelectionStart(null);
  }, []);

  const config = {
    chartRef,
    containerProps: {
      onWheel: handleWheel,
      onMouseDown: handleMouseDown,
      onMouseMove: handleMouseMove,
      onMouseUp: handleMouseUp,
      style: {
        position: 'relative',
        cursor: isPanning ? 'grabbing' : 'grab',
        touchAction: 'none'
      }
    },
    zoomLevel,
    isPanning
  };

  return (
    <div className="chart-interactions">
      {children(config)}
      <div className="chart-controls">
        <button
          className="zoom-in"
          onClick={() => {
            const newZoom = Math.min(3, zoomLevel * 1.2);
            setZoomLevel(newZoom);
            onZoomChange?.(newZoom);
          }}
        >
          <span>+</span>
        </button>
        <button
          className="zoom-out"
          onClick={() => {
            const newZoom = Math.max(0.5, zoomLevel * 0.8);
            setZoomLevel(newZoom);
            onZoomChange?.(newZoom);
          }}
        >
          <span>-</span>
        </button>
        <button
          className="reset"
          onClick={() => {
            setZoomLevel(1);
            onZoomChange?.(1);
            onPanChange?.({ x: 0, y: 0 });
          }}
        >
          <span>Reset</span>
        </button>
      </div>
    </div>
  );
}; 
