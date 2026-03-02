import React from 'react';
import { useStore } from '../store';

const COLORS = ['#ffffff', '#1a1a1a', '#8b5a2b', '#4a5568', '#e2e8f0', '#d4b589', '#5c4033', '#4a0e0e', '#2c3e50', '#8e44ad', '#27ae60', '#c0392b'];
const WOOD_COLORS = ['#ffffff', '#d1a779', '#5c4033', '#d2b48c', '#4a0e0e', '#5e2c04'];
const HANDLE_COLORS = ['#cccccc', '#ffd700', '#111111', '#b87333', '#e5e4e2'];

export function StyleStep() {
  const { 
    cabinetFinish, doorFinish, drawerFinish, 
    cabinetColor, doorColor, drawerColor, interiorColor, handleColor, 
    cabinetWoodPattern, doorWoodPattern, drawerWoodPattern, handleStyle, 
    setCabinetFinish, setDoorFinish, setDrawerFinish, 
    setCabinetColor, setDoorColor, setDrawerColor, setInteriorColor, setHandleColor, 
    setCabinetWoodPattern, setDoorWoodPattern, setDrawerWoodPattern, setHandleStyle 
  } = useStore();

  return (
    <div className="flex flex-col gap-8 h-full overflow-y-visible">
      {/* Surfaces */}
      <div className="space-y-6">
        <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider border-b pb-2">Surfaces</h3>
        
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Cabinet Finish</label>
            <div className="flex gap-2">
              {(['matte', 'glossy', 'wood'] as const).map((f) => (
                <button key={f} onClick={() => setCabinetFinish(f)} className={`flex-1 py-2 rounded-lg border text-xs font-medium capitalize ${cabinetFinish === f ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-gray-200 hover:bg-gray-50'}`}>{f}</button>
              ))}
            </div>
            {cabinetFinish === 'wood' && (
              <div className="flex gap-2 mt-2">
                {(['teak', 'walnut', 'oak', 'mahogany', 'sheesham'] as const).map((w) => (
                  <button key={w} onClick={() => setCabinetWoodPattern(w)} className={`flex-1 py-1.5 rounded-md border text-[10px] font-medium capitalize ${cabinetWoodPattern === w ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-gray-200 hover:bg-gray-50'}`}>{w}</button>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Doors Finish</label>
            <div className="flex flex-wrap gap-2">
              {(['matte', 'glossy', 'wood', 'frosted_glass'] as const).map((f) => (
                <button key={f} onClick={() => setDoorFinish(f)} className={`flex-1 min-w-[70px] py-2 rounded-lg border text-xs font-medium capitalize ${doorFinish === f ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-gray-200 hover:bg-gray-50'}`}>{f.replace('_', ' ')}</button>
              ))}
            </div>
            {doorFinish === 'wood' && (
              <div className="flex gap-2 mt-2">
                {(['teak', 'walnut', 'oak', 'mahogany', 'sheesham'] as const).map((w) => (
                  <button key={w} onClick={() => setDoorWoodPattern(w)} className={`flex-1 py-1.5 rounded-md border text-[10px] font-medium capitalize ${doorWoodPattern === w ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-gray-200 hover:bg-gray-50'}`}>{w}</button>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Drawers Finish</label>
            <div className="flex flex-wrap gap-2">
              {(['matte', 'glossy', 'wood', 'frosted_glass'] as const).map((f) => (
                <button key={f} onClick={() => setDrawerFinish(f)} className={`flex-1 min-w-[70px] py-2 rounded-lg border text-xs font-medium capitalize ${drawerFinish === f ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-gray-200 hover:bg-gray-50'}`}>{f.replace('_', ' ')}</button>
              ))}
            </div>
            {drawerFinish === 'wood' && (
              <div className="flex gap-2 mt-2">
                {(['teak', 'walnut', 'oak', 'mahogany', 'sheesham'] as const).map((w) => (
                  <button key={w} onClick={() => setDrawerWoodPattern(w)} className={`flex-1 py-1.5 rounded-md border text-[10px] font-medium capitalize ${drawerWoodPattern === w ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-gray-200 hover:bg-gray-50'}`}>{w}</button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Colors */}
      <div className="space-y-6">
        <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider border-b pb-2">Colors</h3>
        
        <div>
          <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Cabinet Color</label>
          <div className="flex flex-wrap gap-2">
            {(cabinetFinish === 'wood' ? WOOD_COLORS : COLORS).map((c) => (
              <button key={c} onClick={() => setCabinetColor(c)} className={`w-8 h-8 rounded-full border-2 ${cabinetColor === c ? 'border-indigo-600 scale-110' : 'border-transparent'}`} style={{ backgroundColor: c }} />
            ))}
            <input type="color" value={cabinetColor} onChange={(e) => setCabinetColor(e.target.value)} className="w-8 h-8 p-0 border-0 rounded-full cursor-pointer" />
          </div>
        </div>

        {doorFinish !== 'frosted_glass' && (
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Doors Color</label>
            <div className="flex flex-wrap gap-2">
              {(doorFinish === 'wood' ? WOOD_COLORS : COLORS).map((c) => (
                <button key={c} onClick={() => setDoorColor(c)} className={`w-8 h-8 rounded-full border-2 ${doorColor === c ? 'border-indigo-600 scale-110' : 'border-transparent'}`} style={{ backgroundColor: c }} />
              ))}
              <input type="color" value={doorColor} onChange={(e) => setDoorColor(e.target.value)} className="w-8 h-8 p-0 border-0 rounded-full cursor-pointer" />
            </div>
          </div>
        )}

        {drawerFinish !== 'frosted_glass' && (
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Drawers Color</label>
            <div className="flex flex-wrap gap-2">
              {(drawerFinish === 'wood' ? WOOD_COLORS : COLORS).map((c) => (
                <button key={c} onClick={() => setDrawerColor(c)} className={`w-8 h-8 rounded-full border-2 ${drawerColor === c ? 'border-indigo-600 scale-110' : 'border-transparent'}`} style={{ backgroundColor: c }} />
              ))}
              <input type="color" value={drawerColor} onChange={(e) => setDrawerColor(e.target.value)} className="w-8 h-8 p-0 border-0 rounded-full cursor-pointer" />
            </div>
          </div>
        )}

        <div>
          <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Interior Color</label>
          <div className="flex flex-wrap gap-2">
            {COLORS.map((c) => (
              <button key={c} onClick={() => setInteriorColor(c)} className={`w-8 h-8 rounded-full border-2 ${interiorColor === c ? 'border-indigo-600 scale-110' : 'border-transparent'}`} style={{ backgroundColor: c }} />
            ))}
            <input type="color" value={interiorColor} onChange={(e) => setInteriorColor(e.target.value)} className="w-8 h-8 p-0 border-0 rounded-full cursor-pointer" />
          </div>
        </div>
      </div>

      {/* Handles */}
      <div className="space-y-6">
        <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider border-b pb-2">Handles</h3>
        
        <div>
          <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Handle Style</label>
          <div className="grid grid-cols-3 gap-2">
            {(['bar', 'knob', 'edge', 'hidden', 'ring', 'cup', 't-bar', 'bow', 'recessed', 'leather-pull', 'modern-curve', 'sleek-edge', 'pill-bar', 'classic-curve', 'square-bar', 'thin-bar', 'modern-knob'] as const).map((h) => (
              <button key={h} onClick={() => setHandleStyle(h)} className={`py-2 px-2 rounded-lg border text-[10px] font-medium capitalize ${handleStyle === h ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-gray-200 hover:bg-gray-50'}`}>{h.replace(/-/g, ' ')}</button>
            ))}
          </div>
        </div>

        {handleStyle !== 'hidden' && handleStyle !== 'recessed' && (
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Handle Color</label>
            <div className="flex flex-wrap gap-2">
              {HANDLE_COLORS.map((c) => (
                <button key={c} onClick={() => setHandleColor(c)} className={`w-8 h-8 rounded-full border-2 ${handleColor === c ? 'border-indigo-600 scale-110' : 'border-transparent'}`} style={{ backgroundColor: c }} />
              ))}
              <input type="color" value={handleColor} onChange={(e) => setHandleColor(e.target.value)} className="w-8 h-8 p-0 border-0 rounded-full cursor-pointer" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
