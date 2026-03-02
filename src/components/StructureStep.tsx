import React from 'react';
import { useStore, Section } from '../store';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { GripVertical } from 'lucide-react';

export function StructureStep() {
  const { width, height, depth, sections, setDimensions, setSections, updateSection } = useStore();

  const handleDragEnd = (result: any) => {
    if (!result.destination) return;
    const items = Array.from(sections);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);
    setSections(items);
  };

  const handleSectionCountChange = (count: number) => {
    if (count > sections.length) {
      const newSections = [...sections];
      for (let i = sections.length; i < count; i++) {
        newSections.push({ id: `s${Date.now()}-${i}`, type: 'drawers', heightRatio: 1 });
      }
      setSections(newSections);
    } else if (count < sections.length) {
      setSections(sections.slice(0, count));
    }
  };

  return (
    <div className="flex flex-col gap-8 h-full">
      {/* Dimensions */}
      <div className="space-y-6 shrink-0">
        <div>
          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">Width ({width}cm)</label>
          <input type="range" min="40" max="200" value={width} onChange={(e) => setDimensions(Number(e.target.value), height, depth)} className="w-full mt-2" />
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">Height ({height}cm)</label>
          <input type="range" min="100" max="300" value={height} onChange={(e) => setDimensions(width, Number(e.target.value), depth)} className="w-full mt-2" />
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">Depth ({depth}cm)</label>
          <input type="range" min="30" max="100" value={depth} onChange={(e) => setDimensions(width, height, Number(e.target.value))} className="w-full mt-2" />
        </div>
        <div className="pt-4 border-t border-gray-100">
          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">Sections ({sections.length})</label>
          <input type="range" min="1" max="8" value={sections.length} onChange={(e) => handleSectionCountChange(Number(e.target.value))} className="w-full mt-2" />
        </div>
      </div>

      {/* Sections List */}
      <div className="flex-1 overflow-y-visible">
        <DragDropContext onDragEnd={handleDragEnd}>
          <Droppable droppableId="sections">
            {(provided) => (
              <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-3">
                {sections.map((section, index) => (
                  <Draggable key={section.id} draggableId={section.id} index={index}>
                    {(provided) => (
                      <div ref={provided.innerRef} {...provided.draggableProps} className="flex items-center gap-4 bg-gray-50 p-4 rounded-xl border border-gray-200">
                        <div {...provided.dragHandleProps} className="text-gray-400 hover:text-gray-600">
                          <GripVertical className="w-5 h-5" />
                        </div>
                        
                        <div className="flex-1 grid grid-cols-3 gap-4 items-center">
                          <div>
                            <select 
                              value={section.type} 
                              onChange={(e) => updateSection(section.id, { type: e.target.value as any, doorsType: e.target.value === 'doors' ? 'double' : undefined, shelves: e.target.value === 'doors' ? 1 : undefined })}
                              className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm font-medium"
                            >
                              <option value="doors">Doors</option>
                              <option value="drawers">Drawer</option>
                            </select>
                          </div>
                          
                          <div>
                            <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Height Ratio ({section.heightRatio})</label>
                            <input type="range" min="0.5" max="5" step="0.5" value={section.heightRatio} onChange={(e) => updateSection(section.id, { heightRatio: Number(e.target.value) })} className="w-full" />
                          </div>

                          {section.type === 'doors' && (
                            <div className="flex gap-2">
                              <div className="flex-1">
                                <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Type</label>
                                <select value={section.doorsType} onChange={(e) => updateSection(section.id, { doorsType: e.target.value as any })} className="w-full bg-white border border-gray-300 rounded-lg px-2 py-1 text-xs">
                                  <option value="single">Single</option>
                                  <option value="double">Double</option>
                                </select>
                              </div>
                              <div className="flex-1">
                                <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Shelves ({section.shelves})</label>
                                <input type="range" min="0" max="5" value={section.shelves} onChange={(e) => updateSection(section.id, { shelves: Number(e.target.value) })} className="w-full" />
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </DragDropContext>
      </div>
    </div>
  );
}
