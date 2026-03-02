import React from 'react';
import { useStore } from '../store';

export function DimensionsOverlay() {
  const { width, height, depth, shelves, drawers, doors } = useStore();

  const PANEL_THICKNESS = 2;
  const innerWidth = width - PANEL_THICKNESS * 2;
  const innerHeight = height - PANEL_THICKNESS * 2;
  const innerDepth = depth - PANEL_THICKNESS;

  const drawerHeight = 20;
  const totalDrawersHeight = drawers * drawerHeight;
  const shelvesAreaHeight = innerHeight - totalDrawersHeight;
  
  const shelfSpacing = shelvesAreaHeight / (shelves + 1);

  return (
    <div className="absolute top-6 right-6 bg-white/90 backdrop-blur-md p-4 rounded-2xl shadow-lg border border-gray-200/50 w-64 pointer-events-none z-10">
      <h3 className="text-sm font-bold text-gray-900 mb-3 uppercase tracking-wider">Dimensions</h3>
      
      <div className="space-y-3 text-sm">
        <div>
          <div className="text-gray-500 text-xs font-medium">Overall (W × H × D)</div>
          <div className="font-mono text-gray-900">{width} × {height} × {depth} cm</div>
        </div>

        {drawers > 0 && (
          <div>
            <div className="text-gray-500 text-xs font-medium">Drawers ({drawers}x)</div>
            <div className="font-mono text-gray-900">{innerWidth - 1} × {drawerHeight - 1} × {innerDepth - 1} cm</div>
          </div>
        )}

        {shelves > 0 && (
          <div>
            <div className="text-gray-500 text-xs font-medium">Shelf Spacing</div>
            <div className="font-mono text-gray-900">{Math.round(shelfSpacing)} cm height</div>
          </div>
        )}

        {doors !== 'none' && (
          <div>
            <div className="text-gray-500 text-xs font-medium">Doors ({doors})</div>
            <div className="font-mono text-gray-900">
              {doors === 'single' ? innerWidth - 1 : (innerWidth - 1) / 2} × {shelvesAreaHeight - 1} cm
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
