import React from 'react';
import { useStore } from '../store';
import { motion } from 'motion/react';

export function DimensionsStep() {
  const { width, height, depth, finish, color, interiorColor, woodPattern, setDimensions, setFinish, setColor, setInteriorColor, setWoodPattern, setStep } = useStore();

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      <div>
        <h2 className="text-2xl font-semibold text-gray-900">Dimensions & Style</h2>
        <p className="text-sm text-gray-500 mt-1">Set the external structure of your cupboard.</p>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Width (cm)</label>
          <input
            type="range"
            min="40"
            max="200"
            value={width}
            onChange={(e) => setDimensions(Number(e.target.value), height, depth)}
            className="w-full mt-2"
          />
          <div className="text-right text-sm text-gray-500">{width} cm</div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Height (cm)</label>
          <input
            type="range"
            min="100"
            max="300"
            value={height}
            onChange={(e) => setDimensions(width, Number(e.target.value), depth)}
            className="w-full mt-2"
          />
          <div className="text-right text-sm text-gray-500">{height} cm</div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Depth (cm)</label>
          <input
            type="range"
            min="30"
            max="100"
            value={depth}
            onChange={(e) => setDimensions(width, height, Number(e.target.value))}
            className="w-full mt-2"
          />
          <div className="text-right text-sm text-gray-500">{depth} cm</div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Exterior Finish</label>
          <div className="flex gap-2 mt-2">
            {(['matte', 'glossy', 'wood'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFinish(f)}
                className={`flex-1 py-2 px-4 rounded-lg border text-sm capitalize ${
                  finish === f
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                    : 'border-gray-200 hover:bg-gray-50'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {finish === 'wood' ? (
          <div>
            <label className="block text-sm font-medium text-gray-700">Wood Pattern</label>
            <div className="flex gap-2 mt-2">
              {(['oak', 'walnut', 'mahogany'] as const).map((w) => (
                <button
                  key={w}
                  onClick={() => setWoodPattern(w)}
                  className={`flex-1 py-2 px-4 rounded-lg border text-sm capitalize ${
                    woodPattern === w
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                      : 'border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  {w}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div>
            <label className="block text-sm font-medium text-gray-700">Exterior Color</label>
            <div className="flex gap-2 mt-2">
              {['#ffffff', '#1a1a1a', '#8b5a2b', '#4a5568', '#e2e8f0'].map((c) => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  className={`w-10 h-10 rounded-full border-2 ${
                    color === c ? 'border-indigo-600 scale-110' : 'border-transparent'
                  } transition-transform`}
                  style={{ backgroundColor: c }}
                />
              ))}
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="w-10 h-10 p-0 border-0 rounded-full overflow-hidden cursor-pointer"
              />
            </div>
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700">Interior Color</label>
          <div className="flex gap-2 mt-2">
            {['#ffffff', '#dddddd', '#1a1a1a', '#8b5a2b'].map((c) => (
              <button
                key={c}
                onClick={() => setInteriorColor(c)}
                className={`w-10 h-10 rounded-full border-2 ${
                  interiorColor === c ? 'border-indigo-600 scale-110' : 'border-transparent'
                } transition-transform`}
                style={{ backgroundColor: c }}
              />
            ))}
            <input
              type="color"
              value={interiorColor}
              onChange={(e) => setInteriorColor(e.target.value)}
              className="w-10 h-10 p-0 border-0 rounded-full overflow-hidden cursor-pointer"
            />
          </div>
        </div>
      </div>

      <button
        onClick={() => setStep('internals')}
        className="w-full py-3 px-4 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 transition-colors"
      >
        Next: Internal Compartments
      </button>
    </motion.div>
  );
}
