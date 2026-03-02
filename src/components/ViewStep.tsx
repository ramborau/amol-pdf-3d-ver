import React from 'react';
import { useStore } from '../store';
import { motion } from 'motion/react';
import { Edit2, RotateCcw } from 'lucide-react';

export function ViewStep() {
  const { finish, color, interiorColor, woodPattern, handleStyle, drawers, doors, setFinish, setColor, setInteriorColor, setWoodPattern, setHandleStyle, setStep } = useStore();

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      <div>
        <h2 className="text-2xl font-semibold text-gray-900">Final Design</h2>
        <p className="text-sm text-gray-500 mt-1">
          Interact with your cupboard in 3D. Click doors and drawers to open them.
        </p>
      </div>

      <div className="space-y-4 p-4 bg-gray-50 rounded-xl border border-gray-100">
        <h3 className="text-sm font-medium text-gray-900 flex items-center gap-2">
          <Edit2 className="w-4 h-4" /> Edit Style
        </h3>
        
        <div>
          <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider">Exterior Finish</label>
          <div className="flex gap-2 mt-2">
            {(['matte', 'glossy', 'wood'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFinish(f)}
                className={`flex-1 py-2 px-3 rounded-lg border text-xs font-medium capitalize transition-colors ${
                  finish === f
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                    : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {finish === 'wood' ? (
          <div>
            <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider">Wood Pattern</label>
            <div className="flex gap-2 mt-2">
              {(['oak', 'walnut', 'mahogany'] as const).map((w) => (
                <button
                  key={w}
                  onClick={() => setWoodPattern(w)}
                  className={`flex-1 py-2 px-3 rounded-lg border text-xs font-medium capitalize transition-colors ${
                    woodPattern === w
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                      : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {w}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div>
            <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider">Exterior Color</label>
            <div className="flex gap-2 mt-2">
              {['#ffffff', '#1a1a1a', '#8b5a2b', '#4a5568', '#e2e8f0'].map((c) => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  className={`w-8 h-8 rounded-full border-2 ${
                    color === c ? 'border-indigo-600 scale-110' : 'border-transparent'
                  } transition-transform`}
                  style={{ backgroundColor: c }}
                />
              ))}
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="w-8 h-8 p-0 border-0 rounded-full overflow-hidden cursor-pointer"
              />
            </div>
          </div>
        )}

        <div>
          <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider">Interior Color</label>
          <div className="flex gap-2 mt-2">
            {['#ffffff', '#dddddd', '#1a1a1a', '#8b5a2b'].map((c) => (
              <button
                key={c}
                onClick={() => setInteriorColor(c)}
                className={`w-8 h-8 rounded-full border-2 ${
                  interiorColor === c ? 'border-indigo-600 scale-110' : 'border-transparent'
                } transition-transform`}
                style={{ backgroundColor: c }}
              />
            ))}
            <input
              type="color"
              value={interiorColor}
              onChange={(e) => setInteriorColor(e.target.value)}
              className="w-8 h-8 p-0 border-0 rounded-full overflow-hidden cursor-pointer"
            />
          </div>
        </div>

        {(drawers > 0 || doors !== 'none') && (
          <div>
            <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider">Handle Style</label>
            <div className="flex gap-2 mt-2">
              {(['bar', 'knob', 'edge', 'hidden'] as const).map((h) => (
                <button
                  key={h}
                  onClick={() => setHandleStyle(h)}
                  className={`flex-1 py-2 px-3 rounded-lg border text-xs font-medium capitalize transition-colors ${
                    handleStyle === h
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                      : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {h}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <button
        onClick={() => setStep('internals')}
        className="w-full py-3 px-4 flex items-center justify-center gap-2 bg-white border border-gray-200 text-gray-700 rounded-xl font-medium hover:bg-gray-50 transition-colors"
      >
        <RotateCcw className="w-4 h-4" />
        Modify Structure
      </button>
    </motion.div>
  );
}
