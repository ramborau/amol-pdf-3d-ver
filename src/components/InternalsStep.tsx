import React from 'react';
import { useStore } from '../store';
import { motion } from 'motion/react';

export function InternalsStep() {
  const { shelves, drawers, doors, height, handleStyle, setInternals, setHandleStyle, setStep } = useStore();

  const maxDrawers = Math.floor(height / 30); // max 1 drawer per 30cm
  const maxShelves = Math.floor(height / 20); // max 1 shelf per 20cm

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      <div>
        <h2 className="text-2xl font-semibold text-gray-900">Internal Compartments</h2>
        <p className="text-sm text-gray-500 mt-1">Design the inside of your cupboard.</p>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Drawers (Bottom)</label>
          <input
            type="range"
            min="0"
            max={maxDrawers}
            value={drawers}
            onChange={(e) => setInternals(shelves, Number(e.target.value), doors)}
            className="w-full mt-2"
          />
          <div className="text-right text-sm text-gray-500">{drawers} drawers</div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Shelves</label>
          <input
            type="range"
            min="0"
            max={maxShelves}
            value={shelves}
            onChange={(e) => setInternals(Number(e.target.value), drawers, doors)}
            className="w-full mt-2"
          />
          <div className="text-right text-sm text-gray-500">{shelves} shelves</div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Doors</label>
          <div className="flex gap-2 mt-2">
            {(['none', 'single', 'double'] as const).map((d) => (
              <button
                key={d}
                onClick={() => setInternals(shelves, drawers, d)}
                className={`flex-1 py-2 px-4 rounded-lg border text-sm capitalize ${
                  doors === d
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                    : 'border-gray-200 hover:bg-gray-50'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        {(drawers > 0 || doors !== 'none') && (
          <div>
            <label className="block text-sm font-medium text-gray-700">Handle Style</label>
            <div className="flex gap-2 mt-2">
              {(['bar', 'knob', 'edge', 'hidden'] as const).map((h) => (
                <button
                  key={h}
                  onClick={() => setHandleStyle(h)}
                  className={`flex-1 py-2 px-4 rounded-lg border text-sm capitalize ${
                    handleStyle === h
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                      : 'border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  {h}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="flex gap-4">
        <button
          onClick={() => setStep('dimensions')}
          className="flex-1 py-3 px-4 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-colors"
        >
          Back
        </button>
        <button
          onClick={() => setStep('view')}
          className="flex-1 py-3 px-4 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 transition-colors"
        >
          View 3D Design
        </button>
      </div>
    </motion.div>
  );
}
