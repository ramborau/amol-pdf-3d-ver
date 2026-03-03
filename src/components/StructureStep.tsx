import React from 'react';
import { useStore, CompartmentType } from '../store';
import { Columns, DoorClosed, ArrowLeftRight, Ban, LayoutList, Layers, MousePointer2, Minus, Trash2, Wand2 } from 'lucide-react';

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
    numSections, globalDoorType, activeTool, randomize,
    setDimensions, setNumSections, setGlobalDoorType, setActiveTool
  } = useStore();

  return (
    <div className="flex flex-col gap-8 h-full">
      {/* Dimensions Box */}
      <div className="space-y-6 shrink-0 bg-white p-5 rounded-2xl border border-gray-100 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 left-0 w-1 h-full bg-[#075e54]" />

        <div>
          <div className="flex justify-between items-end mb-2">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Width</label>
            <span className="text-sm font-bold text-[#075e54]">{width} cm</span>
          </div>
          <input type="range" min="40" max="400" value={width} onChange={(e) => setDimensions(Number(e.target.value), height, depth)} className="w-full accent-[#075e54]" />
        </div>
        <div>
          <div className="flex justify-between items-end mb-2">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Height</label>
            <span className="text-sm font-bold text-[#075e54]">{height} cm</span>
          </div>
          <input type="range" min="100" max="350" value={height} onChange={(e) => setDimensions(width, Number(e.target.value), depth)} className="w-full accent-[#075e54]" />
        </div>
        <div>
          <div className="flex justify-between items-end mb-2">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Depth</label>
            <span className="text-sm font-bold text-[#075e54]">{depth} cm</span>
          </div>
          <input type="range" min="30" max="100" value={depth} onChange={(e) => setDimensions(width, height, Number(e.target.value))} className="w-full accent-[#075e54]" />
        </div>
      </div>

      {/* Global Configuration */}
      <div className="space-y-6 flex-1 bg-white p-5 rounded-2xl border border-gray-100 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 left-0 w-1 h-full bg-[#128c7e]" />

        <div>
          <div className="flex items-center gap-2 mb-3">
            <Columns className="w-4 h-4 text-[#128c7e]" />
            <label className="text-xs font-bold text-gray-600 uppercase tracking-widest">Internal Sections</label>
          </div>
          <div className="flex bg-gray-100 p-1 rounded-xl">
             {[2, 3, 4].map(num => (
               <button
                  key={num}
                  onClick={() => setNumSections(num as any)}
                  className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all ${numSections === num ? 'bg-white text-[#075e54] shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
               >
                 {num} Columns
               </button>
             ))}
          </div>
        </div>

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
             <label className="text-xs font-bold text-gray-600 uppercase tracking-widest">Interior Catalog</label>
           </div>

           <div className="flex justify-between items-center mb-4 bg-blue-50 p-3 rounded-lg border border-blue-100">
             <p className="text-xs text-blue-700 font-medium">Drag items onto the 3D wardrobe.</p>
             <div className="flex gap-2">
               <button
                 onClick={() => randomize()}
                 className="flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-bold transition-all bg-indigo-500 text-white shadow-md hover:bg-indigo-600"
               >
                 <Wand2 className="w-4 h-4" />
                 Random Interior
               </button>
               <button
                 onClick={() => setActiveTool(activeTool === 'delete' ? 'none' : 'delete')}
                 className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-bold transition-all ${activeTool === 'delete' ? 'bg-red-500 text-white shadow-md' : 'bg-white text-red-500 border border-red-200 hover:bg-red-50'}`}
               >
                 <Trash2 className="w-4 h-4" />
                 Delete Tool
               </button>
             </div>
           </div>

           <div className="flex-1 overflow-y-auto pr-2 space-y-6 custom-scrollbar">
             {Array.from(new Set(CATALOG_ITEMS.map(item => item.category))).map(category => (
               <div key={category}>
                 <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 sticky top-0 bg-white py-1 z-10">{category}</h4>
                 <div className="grid grid-cols-2 gap-2">
                   {CATALOG_ITEMS.filter(item => item.category === category).map(item => {
                     const Icon = item.icon;
                     return (
                       <div
                         key={item.id}
                         draggable
                         onDragStart={(e) => {
                           e.dataTransfer.setData('compartmentType', item.id);
                           e.dataTransfer.effectAllowed = 'copy';
                         }}
                         className="flex flex-col items-center gap-2 p-3 rounded-xl border border-gray-200 bg-gray-50 hover:border-[#075e54] hover:bg-white transition-all cursor-grab active:cursor-grabbing group"
                       >
                         <div className="relative w-10 h-10 flex items-center justify-center">
                           <img
                             src={`/images/thumbnails/${item.id}.jpg`}
                             alt={item.label}
                             className="w-full h-full object-contain drop-shadow-sm transition-transform group-hover:scale-110"
                             onError={(e) => {
                               e.currentTarget.style.display = 'none';
                               if (e.currentTarget.nextElementSibling) {
                                 e.currentTarget.nextElementSibling.classList.remove('hidden');
                               }
                             }}
                           />
                           <Icon className="w-6 h-6 text-gray-400 group-hover:text-[#075e54] transition-colors hidden" />
                         </div>
                         <span className="font-bold text-[10px] text-center text-gray-600 leading-tight">{item.label}</span>
                       </div>
                     );
                   })}
                 </div>
               </div>
             ))}
           </div>
        </div>

      </div>
    </div>
  );
}
