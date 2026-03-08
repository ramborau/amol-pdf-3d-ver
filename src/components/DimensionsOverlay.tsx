import React from 'react';
import { useStore } from '../store';

export function DimensionsOverlay() {
  const { width, height, depth, sections, globalDoorType } = useStore();

  const renderWidth = width * 30;
  const renderHeight = height * 30;
  const renderDepth = depth * 30;

  const PANEL_THICKNESS = 2;
  const innerWidth = renderWidth - PANEL_THICKNESS * 2;
  const innerHeight = renderHeight - PANEL_THICKNESS * 2;
  const innerDepth = renderDepth - PANEL_THICKNESS;

  // Calculate totals from sections array
  let drawersCount = 0;
  let shelvesCount = 0;
  sections.forEach(s => {
    s.compartments.forEach(c => {
      if (c.type === 'drawer_solid') drawersCount++;
      if (c.type === 'storage_shelf') shelvesCount++;
    });
  });

  const doors = globalDoorType === 'none' ? 0 : 2;

  const shelfSpacing = shelvesCount > 0 ? (height / (shelvesCount + 1)) : 0;
  const drawerHeight = 0.075 * height; // This is in feet

  return (
    <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm p-4 rounded-xl shadow-lg border border-gray-100 pointer-events-none z-10 w-64 ring-1 ring-black/5">
      <h3 className="text-sm font-bold text-gray-900 mb-3 uppercase tracking-wider">Dimensions</h3>

      <div className="space-y-3 text-sm">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <div className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-1">Width</div>
            <div className="text-base font-semibold text-gray-900">{width} ft</div>
          </div>
          <div>
            <div className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-1">Height</div>
            <div className="text-base font-semibold text-gray-900">{height} ft</div>
          </div>
          <div>
            <div className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-1">Depth</div>
            <div className="text-base font-semibold text-gray-900">{depth} ft</div>
          </div>
        </div>

        {drawersCount > 0 && (
          <div>
            <div className="text-gray-500 text-xs font-medium">Drawers ({drawersCount}x)</div>
            <div className="font-mono text-gray-900">{Math.round(innerWidth - 1)} × {Math.round(drawerHeight * 30)} × {Math.round(innerDepth - 1)} cm</div>
          </div>
        )}

        {shelvesCount > 0 && (
          <div>
            <div className="text-gray-500 text-xs font-medium">Shelf Spacing</div>
            <div className="font-mono text-gray-900">~{shelfSpacing.toFixed(1)} ft height</div>
          </div>
        )}

        {doors > 0 && (
          <div>
            <div className="text-gray-500 text-xs font-medium">Exterior Doors ({doors}x)</div>
            <div className="font-mono text-gray-900">{Math.round(renderWidth / 2 - 0.2)} × {Math.round(renderHeight - 0.2)} cm</div>
          </div>
        )}
      </div>
    </div>
  );
}
