import React from 'react';
import { useStore, CompartmentType } from '../store';
import { DoorClosed, ArrowLeftRight, Ban, LayoutList, Layers, MousePointer2, Minus, Trash2, Wand2 } from 'lucide-react';

import { ASSET_MAP } from '../assetMap';

const getCategory = (id: string) => {
  if (id.includes('rail') || id.includes('rack')) return 'Hanging & Racks';
  if (id.includes('shelf')) return 'Shelves';
  if (id.includes('tray')) return 'Sliding Trays';
  if (id.includes('drawer') && !id.includes('mat') && !id.includes('set')) return 'Drawers';
  if (id.includes('basket') || id.includes('shoe_box')) return 'Baskets & Shoes';
  return 'Storage Cases & Mats';
};

const CATALOG_ITEMS = Object.entries(ASSET_MAP).map(([id, data]) => ({
  id: id as CompartmentType,
  label: data.title,
  icon: id.includes('rail') ? Minus : (id.includes('drawer') || id.includes('tray') ? LayoutList : Layers),
  category: getCategory(id)
}));

export function StructureStep() {
  const {
    width, height, depth,
    numSections, globalDoorType, activeTool, randomize, sections,
    floorTexture,
    setDimensions, setNumSections, setGlobalDoorType, setActiveTool, setColumnConfig, setFloorTexture
  } = useStore();

  return (
    <div className="flex flex-col gap-8 h-full">
      {/* Dimensions Box */}
      <div className="space-y-6 shrink-0 bg-white p-5 rounded-2xl border border-gray-100 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 left-0 w-1 h-full bg-[#075e54]" />

        <div>
          <div className="flex justify-between items-end mb-2">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Height</label>
            <span className="text-sm font-bold text-[#075e54]">{height} ft</span>
          </div>
          <input type="range" min="6" max="12" step="1" value={height} onChange={(e) => setDimensions(width, Number(e.target.value), depth)} className="w-full accent-[#075e54]" />
        </div>
        <div>
          <div className="flex justify-between items-end mb-2">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Width</label>
            <span className="text-sm font-bold text-[#075e54]">{width} ft</span>
          </div>
          <div className="flex bg-gray-100 p-1 rounded-xl">
             {[3, 6, 9].map(w => (
               <button
                  key={w}
                  onClick={() => setDimensions(w, height, depth)}
                  className={`flex-1 py-1 rounded-lg text-sm font-semibold transition-all ${width === w ? 'bg-white text-[#075e54] shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
               >
                 {w} ft
               </button>
             ))}
          </div>
        </div>
        <div>
          <div className="flex justify-between items-end mb-2">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Depth</label>
            <span className="text-sm font-bold text-[#075e54]">{depth} ft (Fixed)</span>
          </div>
        </div>

        {/* Floor Texture */}
        <div>
          <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 block">Floor Pattern</label>
          <div className="grid grid-cols-4 gap-2">
            <button
              onClick={() => setFloorTexture('none')}
              className={`aspect-square rounded-lg border-2 transition-all flex items-center justify-center text-[10px] font-bold ${floorTexture === 'none' ? 'border-[#075e54] bg-[#075e54]/10 text-[#075e54]' : 'border-gray-200 text-gray-400 hover:border-gray-300'}`}
            >
              None
            </button>
            {[
              { id: 'marble-diamond', label: 'Marble', img: '/images/floors/marble-diamond.png' },
              { id: 'herringbone-grey', label: 'Herringbone', img: '/images/floors/herringbone-grey.png' },
              { id: 'oak-plank', label: 'Oak Plank', img: '/images/floors/oak-plank.png' }
            ].map(f => (
              <button
                key={f.id}
                onClick={() => setFloorTexture(f.id)}
                className={`aspect-square rounded-lg border-2 transition-all overflow-hidden relative group ${floorTexture === f.id ? 'border-[#075e54] scale-105 shadow-md' : 'border-gray-200 hover:border-gray-300'}`}
              >
                <img src={f.img} alt={f.label} className="w-full h-full object-cover" />
                <div className="absolute inset-x-0 bottom-0 bg-black/50 text-white text-[8px] font-bold py-0.5">{f.label}</div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Global Configuration */}
      <div className="space-y-6 flex-1 bg-white p-5 rounded-2xl border border-gray-100 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 left-0 w-1 h-full bg-[#128c7e]" />

        <div>
          <div className="flex items-center gap-2 mb-3">
            <DoorClosed className="w-4 h-4 text-[#128c7e]" />
            <label className="text-xs font-bold text-gray-600 uppercase tracking-widest">Exterior Doors</label>
          </div>
          <div className="grid gap-2">
             <button
                onClick={() => setGlobalDoorType('sliding')}
                className={`flex items-center gap-3 p-3 rounded-xl border-2 transition-all ${globalDoorType === 'sliding' ? 'border-[#075e54] bg-[#075e54]/5 text-[#075e54]' : 'border-gray-100 text-gray-500 hover:border-gray-200'}`}
             >
               <ArrowLeftRight className="w-5 h-5 flex-shrink-0" />
               <div className="text-left">
                 <div className="font-bold text-sm">Sliding Doors</div>
                 <div className="text-xs opacity-70">Smooth horizontal track system</div>
               </div>
             </button>

             <button
                onClick={() => setGlobalDoorType('hinged')}
                className={`flex items-center gap-3 p-3 rounded-xl border-2 transition-all ${globalDoorType === 'hinged' ? 'border-[#075e54] bg-[#075e54]/5 text-[#075e54]' : 'border-gray-100 text-gray-500 hover:border-gray-200'}`}
             >
               <DoorClosed className="w-5 h-5 flex-shrink-0" />
               <div className="text-left">
                 <div className="font-bold text-sm">Hinged Doors</div>
                 <div className="text-xs opacity-70">Traditional swinging outward doors</div>
               </div>
             </button>

             <button
                onClick={() => setGlobalDoorType('none')}
                className={`flex items-center gap-3 p-3 rounded-xl border-2 transition-all ${globalDoorType === 'none' ? 'border-[#075e54] bg-[#075e54]/5 text-[#075e54]' : 'border-gray-100 text-gray-500 hover:border-gray-200'}`}
             >
               <Ban className="w-5 h-5 flex-shrink-0" />
               <div className="text-left">
                 <div className="font-bold text-sm">Open Concept (No Doors)</div>
                 <div className="text-xs opacity-70">Exposed walkthrough wardrobe</div>
               </div>
             </button>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-gray-100 flex flex-col h-[500px]">
           <div className="flex items-center gap-2 mb-2">
             <LayoutList className="w-4 h-4 text-[#128c7e]" />
             <label className="text-xs font-bold text-gray-600 uppercase tracking-widest">Internal Configurator</label>
           </div>

           <div className="flex gap-2 overflow-x-auto pb-2 custom-scrollbar">
             {Array.from({ length: numSections }).map((_, i) => (
               <button
                 key={i}
                 onClick={() => setActiveTool(`edit-s${i}` as any)}
                 className={`px-4 py-2 rounded-lg text-sm font-bold whitespace-nowrap transition-all ${activeTool === `edit-s${i}` || (activeTool === 'none' && i === 0) ? 'bg-[#075e54] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
               >
                 Column {i + 1}
               </button>
             ))}
           </div>

           {/* Per-Column Settings */}
           <div className="flex-1 overflow-y-auto mt-4 space-y-6">
             {Array.from({ length: numSections }).map((_, colIndex) => {
               const isActive = activeTool === `edit-s${colIndex}` || (activeTool === 'none' && colIndex === 0 && !activeTool.startsWith('edit-s'));
               if (!isActive) return null;

               const section = sections[colIndex];
               const currentShelves = section?.compartments.filter(c => c.type === 'storage_shelf' && c.posY !== 0.9).length || 0;
               const currentDrawers = section?.compartments.filter(c => c.type === 'drawer_solid').length || 0;
               const currentRod = section?.compartments.some(c => c.type === 'hanging_rail') || false;
               const currentLoft = section?.compartments.some(c => c.type === 'storage_shelf' && c.posY === 0.9) || false;

               const updateConfig = (updates: any) => {
                 if (!section) return;
                 setColumnConfig(section.id, {
                   shelves: currentShelves,
                   drawers: currentDrawers,
                   hangingRod: currentRod,
                   loft: currentLoft,
                   ...updates
                 });
               };

               return (
                 <div key={colIndex} className="p-4 bg-gray-50 rounded-xl border border-gray-200 flex flex-col gap-6">
                   {/* Shelves */}
                   <div>
                     <div className="flex justify-between items-end mb-2">
                       <label className="text-xs font-bold text-gray-700 uppercase">Shelves</label>
                       <span className="text-xs font-bold text-[#075e54]">{currentShelves}</span>
                     </div>
                     <input type="range" min="0" max="6" step="1" value={currentShelves} onChange={(e) => updateConfig({ shelves: Number(e.target.value) })} className="w-full accent-[#075e54]" />
                   </div>

                   {/* Drawers */}
                   <div>
                     <div className="flex justify-between items-end mb-2">
                       <label className="text-xs font-bold text-gray-700 uppercase">Drawers (Bottom)</label>
                       <span className="text-xs font-bold text-[#075e54]">{currentDrawers}</span>
                     </div>
                     <input type="range" min="0" max="6" step="1" value={currentDrawers} onChange={(e) => updateConfig({ drawers: Number(e.target.value) })} className="w-full accent-[#075e54]" />
                   </div>

                   {/* Hanging Rod */}
                   <div className="flex items-center justify-between">
                     <label className="text-xs font-bold text-gray-700 uppercase">Hanging Rod</label>
                     <button
                       onClick={() => updateConfig({ hangingRod: !currentRod })}
                       className={`w-12 h-6 rounded-full p-1 transition-colors ${currentRod ? 'bg-[#075e54]' : 'bg-gray-300'}`}
                     >
                       <div className={`w-4 h-4 rounded-full bg-white transition-transform ${currentRod ? 'translate-x-6' : 'translate-x-0'}`} />
                     </button>
                   </div>

                   {/* Loft */}
                   <div className="flex items-center justify-between">
                     <label className="text-xs font-bold text-gray-700 uppercase">Loft (Top Section)</label>
                     <button
                       onClick={() => updateConfig({ loft: !currentLoft })}
                       className={`w-12 h-6 rounded-full p-1 transition-colors ${currentLoft ? 'bg-[#075e54]' : 'bg-gray-300'}`}
                     >
                       <div className={`w-4 h-4 rounded-full bg-white transition-transform ${currentLoft ? 'translate-x-6' : 'translate-x-0'}`} />
                     </button>
                   </div>
                 </div>
               );
             })}
           </div>
        </div>

      </div>
    </div>
  );
}
