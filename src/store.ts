import { create } from 'zustand';

export type FinishType = 'wood' | 'matte' | 'glossy' | 'metallic';
export type DoorFinishType = FinishType | 'frosted_glass';
export type DrawerFinishType = FinishType | 'frosted_glass';
export type InteriorFinishType = 'matte' | 'glossy' | 'wood';
export type HandleType = 'bar' | 'knob' | 'edge' | 'hidden' | 'ring' | 'cup' | 't-bar' | 'bow' | 'recessed' | 'leather-pull' | 'modern-curve' | 'sleek-edge' | 'pill-bar' | 'classic-curve' | 'square-bar' | 'thin-bar' | 'modern-knob';
export type WoodPatternType = 'teak' | 'walnut' | 'oak' | 'mahogany' | 'sheesham';
import { ASSET_MAP } from './assetMap';
export type CompartmentType = keyof typeof ASSET_MAP;
export type BuilderTool = 'none' | CompartmentType | 'delete';

export interface Compartment {
  id: string;
  type: CompartmentType;
  posY: number; // Fractional position from bottom (0.0 to 1.0) inside the section
  heightRatio: number; // Used to calculate world height
}

export interface Section {
  id: string;
  compartments: Compartment[];
}

interface CupboardState {
  step: 1 | 2 | 3;
  width: number;
  height: number;
  depth: number;

  cabinetFinish: FinishType;
  doorFinish: DoorFinishType;
  drawerFinish: DrawerFinishType;
  interiorFinish: InteriorFinishType;

  cabinetColor: string;
  doorColor: string;
  drawerColor: string;
  interiorColor: string;

  cabinetWoodPattern: WoodPatternType;
  doorWoodPattern: WoodPatternType;
  drawerWoodPattern: WoodPatternType;
  interiorWoodPattern: WoodPatternType;

  cabinetWoodTint: string;
  doorWoodTint: string;
  drawerWoodTint: string;
  interiorWoodTint: string;

  interiorProfileLights: boolean;
  doorMirror: boolean;
  doorMirrorLights: boolean;
  lightTemperature: '2000K' | '4000K' | '6000K';
  globalLightsOn: boolean;

  handleStyle: string; // Now maps to an image filename or special 'hidden'/'recessed' string
  handleColor: string;
  handleFinish: 'matte' | 'metallic' | 'glossy';
  handleSize: number; // 1 to 2

  globalDoorType: 'sliding' | 'hinged' | 'none';
  numSections: 2 | 3 | 4;

  activeTool: BuilderTool;

  sections: Section[];
  openStates: Record<string, boolean>;

  generatedImages: string[];

  floorTexture: string; // 'none' | 'marble-diamond' | 'herringbone-grey' | 'oak-plank'

  setStep: (step: 1 | 2 | 3) => void;
  setDimensions: (width: number, height: number, depth: number) => void;

  setCabinetFinish: (finish: FinishType) => void;
  setDoorFinish: (finish: DoorFinishType) => void;
  setDrawerFinish: (finish: DoorFinishType) => void;
  setInteriorFinish: (finish: InteriorFinishType) => void;

  setCabinetColor: (color: string) => void;
  setDoorColor: (color: string) => void;
  setDrawerColor: (color: string) => void;
  setInteriorColor: (color: string) => void;

  setCabinetWoodPattern: (pattern: WoodPatternType) => void;
  setDoorWoodPattern: (pattern: WoodPatternType) => void;
  setDrawerWoodPattern: (pattern: WoodPatternType) => void;
  setInteriorWoodPattern: (pattern: WoodPatternType) => void;

  setCabinetWoodTint: (color: string) => void;
  setDoorWoodTint: (color: string) => void;
  setDrawerWoodTint: (color: string) => void;
  setInteriorWoodTint: (color: string) => void;

  setInteriorProfileLights: (val: boolean) => void;
  setDoorMirror: (val: boolean) => void;
  setDoorMirrorLights: (val: boolean) => void;
  setLightTemperature: (temp: '2000K' | '4000K' | '6000K') => void;
  setGlobalLightsOn: (val: boolean) => void;

  setHandleStyle: (style: string) => void;
  setHandleColor: (color: string) => void;
  setHandleFinish: (finish: 'matte' | 'metallic' | 'glossy') => void;
  setHandleSize: (size: number) => void;

  setGlobalDoorType: (type: 'sliding' | 'hinged' | 'none') => void;
  setNumSections: (num: 2 | 3 | 4) => void;
  setFloorTexture: (tex: string) => void;

  setActiveTool: (tool: BuilderTool) => void;

  setSections: (sections: Section[]) => void;
  updateSection: (id: string, updates: Partial<Section>) => void;
  setColumnConfig: (sectionId: string, config: { shelves: number; drawers: number; hangingRod: boolean; loft: boolean }) => void;
  addCompartment: (sectionId: string, compartment: Compartment) => void;
  removeCompartment: (sectionId: string, compartmentId: string) => void;
  updateCompartment: (sectionId: string, compartmentId: string, updates: Partial<Compartment>, targetSectionId?: string) => void;

  toggleOpen: (id: string) => void;
  setAllOpen: (isOpen: boolean) => void;
  randomize: () => void;
  reset: () => void;

  addGeneratedImages: (images: string[]) => void;
}

const defaultSections: Section[] = [
  {
    id: 's1',
    compartments: [
      { id: 'c1', type: 'storage_shelf', posY: 0.8, heightRatio: 0.05 },
      { id: 'c2', type: 'hanging_rail', posY: 0.75, heightRatio: 0.05 }
    ]
  },
  {
    id: 's2',
    compartments: [
      { id: 'c3', type: 'drawer_compact', posY: 0.1, heightRatio: 0.075 },
      { id: 'c4', type: 'drawer_compact', posY: 0.2, heightRatio: 0.075 },
      { id: 'c5', type: 'drawer_compact', posY: 0.3, heightRatio: 0.075 },
      { id: 'c6', type: 'storage_shelf', posY: 0.6, heightRatio: 0.05 }
    ]
  }
];

const EXT_COLORS = ['#F5F5F5', '#E8E6E1', '#D9D9D6', '#A8A9AD', '#5F6368', '#2F2F2F', '#1C1C1C', '#8B6F47', '#6B4F3A', '#5A3E36', '#3F4A3C', '#2F3E46', '#1F2A44', '#6D6875', '#B08968'];
const INT_COLORS = ['#FFFFFF', '#FAF9F6', '#F0EDE5', '#EDEADE', '#E3E4E2', '#DAD7CD', '#CFCFC4', '#BFC0C0', '#E6D5C3', '#D7B899', '#F2EFEA', '#EAE0D5', '#D6CCC2', '#C9ADA7', '#F8F4E3'];
const HANDLE_COLORS = ['#cccccc', '#ffd700', '#111111', '#b87333', '#e5e4e2'];
const FINISHES: FinishType[] = ['wood', 'matte', 'glossy', 'metallic'];
const DOOR_FINISHES: DoorFinishType[] = ['wood', 'matte', 'glossy', 'metallic', 'frosted_glass'];
const WOOD_PATTERNS: WoodPatternType[] = ['teak', 'walnut', 'oak', 'mahogany', 'sheesham'];
const BASIC_HANDLES = ['hidden', 'recessed'];

const randomItem = <T,>(arr: T[] | readonly T[]): T => arr[Math.floor(Math.random() * arr.length)];
const randomNumber = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

export const checkCollision = (sections: Section[], sectionId: string, ignoreCompartmentId: string | null, newPosY: number, heightRatio: number): boolean => {
  const section = sections.find(s => s.id === sectionId);
  if (!section) return false;

  const newTop = newPosY + heightRatio;
  const newBottom = newPosY;

  // Minimum spacing between compartments to prevent visual overlap
  const buffer = 0.03;

  for (const comp of section.compartments) {
    if (comp.id === ignoreCompartmentId) continue;

    const compBottom = comp.posY;
    const compTop = comp.posY + comp.heightRatio;

    // Check for overlap:
    // (newBottom < compTop) AND (newTop > compBottom)
    if (newBottom + buffer < compTop && newTop - buffer > compBottom) {
      return true;
    }
  }
  return false;
};

export const useStore = create<CupboardState>((set) => ({
  step: 1,
  width: 6, // feet
  height: 8, // feet
  depth: 2, // feet

  cabinetFinish: 'matte',
  doorFinish: 'matte',
  drawerFinish: 'matte',
  interiorFinish: 'matte',

  cabinetColor: '#F5F5F5',
  doorColor: '#F5F5F5',
  drawerColor: '#FFFFFF',
  interiorColor: '#FFFFFF',

  cabinetWoodPattern: 'oak',
  doorWoodPattern: 'oak',
  drawerWoodPattern: 'oak',
  interiorWoodPattern: 'oak',

  cabinetWoodTint: '#FFFFFF',
  doorWoodTint: '#FFFFFF',
  drawerWoodTint: '#FFFFFF',
  interiorWoodTint: '#FFFFFF',

  interiorProfileLights: false,
  doorMirror: false,
  doorMirrorLights: false,
  lightTemperature: '4000K',
  globalLightsOn: true,

  handleStyle: 'bar-tube',
  handleColor: '#D4AF37',
  handleFinish: 'metallic',
  handleSize: 1.0,

  globalDoorType: 'hinged',
  numSections: 2,

  activeTool: 'none',

  sections: defaultSections,
  openStates: {},

  generatedImages: [],

  floorTexture: 'oak-plank',

  setStep: (step) => set({ step }),
  setFloorTexture: (floorTexture) => set({ floorTexture }),
  setDimensions: (width, height, depth) => set((state) => {
    const numSections = Math.floor(width / 3) as 2 | 3 | 4;

    // If sections need adjusting based on width
    const newSections = [...state.sections];
    while (newSections.length < numSections) {
      newSections.push({ id: `s${Date.now()}-${newSections.length}`, compartments: [] });
    }

    return { width, height, depth, numSections, sections: newSections.slice(0, numSections) };
  }),

  setCabinetFinish: (cabinetFinish) => set({ cabinetFinish }),
  setDoorFinish: (doorFinish) => set({ doorFinish }),
  setDrawerFinish: (drawerFinish) => set({ drawerFinish }),
  setInteriorFinish: (interiorFinish) => set({ interiorFinish }),

  setCabinetColor: (cabinetColor) => set({ cabinetColor }),
  setDoorColor: (doorColor) => set({ doorColor }),
  setDrawerColor: (drawerColor) => set({ drawerColor }),
  setInteriorColor: (interiorColor) => set({ interiorColor }),

  setCabinetWoodPattern: (pattern) => set({ cabinetWoodPattern: pattern }),
  setDoorWoodPattern: (pattern) => set({ doorWoodPattern: pattern }),
  setDrawerWoodPattern: (pattern) => set({ drawerWoodPattern: pattern }),
  setInteriorWoodPattern: (pattern) => set({ interiorWoodPattern: pattern }),

  setCabinetWoodTint: (color) => set({ cabinetWoodTint: color }),
  setDoorWoodTint: (color) => set({ doorWoodTint: color }),
  setDrawerWoodTint: (color) => set({ drawerWoodTint: color }),
  setInteriorWoodTint: (color) => set({ interiorWoodTint: color }),

  setInteriorProfileLights: (val) => set({ interiorProfileLights: val }),
  setDoorMirror: (val) => set({ doorMirror: val }),
  setDoorMirrorLights: (val) => set({ doorMirrorLights: val }),
  setLightTemperature: (temp) => set({ lightTemperature: temp }),
  setGlobalLightsOn: (val) => set({ globalLightsOn: val }),

  setHandleStyle: (handleStyle) => set({ handleStyle }),
  setHandleColor: (handleColor) => set({ handleColor }),
  setHandleFinish: (handleFinish) => set({ handleFinish }),
  setHandleSize: (handleSize) => set({ handleSize }),

  setGlobalDoorType: (globalDoorType) => set({ globalDoorType }),
  setNumSections: (numSections) => set((state) => {
    // If increasing, copy existing and add blank sections
    const newSections = [...state.sections];
    while (newSections.length < numSections) {
      newSections.push({ id: `s${Date.now()}-${newSections.length}`, compartments: [] });
    }
    // If decreasing, slice
    return { numSections, sections: newSections.slice(0, numSections) };
  }),

  setActiveTool: (activeTool) => set({ activeTool }),

  setSections: (sections) => set({ sections }),
  updateSection: (id, updates) => set((state) => ({
    sections: state.sections.map(s => s.id === id ? { ...s, ...updates } : s)
  })),
  setColumnConfig: (sectionId, config) => set((state) => {
    return {
      sections: state.sections.map(s => {
        if (s.id !== sectionId) return s;

        const newCompartments: Compartment[] = [];
        let currentY = 0.02; // Start from bottom

        // Add Drawers at bottom
        for (let i = 0; i < config.drawers; i++) {
          newCompartments.push({
            id: `c-drw-${Date.now()}-${i}`,
            type: 'drawer_solid',
            posY: currentY,
            heightRatio: 0.075
          });
          currentY += 0.1; // Drawer spacing
        }

        // Add Shelves above drawers
        for (let i = 0; i < config.shelves; i++) {
          // ensure shelves don't overlap hanging rod if present
          if (config.hangingRod && currentY > 0.65) break;
          newCompartments.push({
            id: `c-shlf-${Date.now()}-${i}`,
            type: 'storage_shelf',
            posY: currentY,
            heightRatio: 0.05
          });
          currentY += 0.12; // Shelf spacing
        }

        // Hanging Rod
        if (config.hangingRod) {
          newCompartments.push({
            id: `c-rod-${Date.now()}`,
            type: 'hanging_rail',
            posY: config.loft ? 0.75 : 0.85,
            heightRatio: 0.05
          });
        }

        // Loft (Top shelf acting as loft divider)
        if (config.loft) {
          newCompartments.push({
            id: `c-loft-${Date.now()}`,
            type: 'storage_shelf',
            posY: 0.9,
            heightRatio: 0.05
          });
        }

        return { ...s, compartments: newCompartments };
      })
    };
  }),
  addCompartment: (sectionId, compartment) => set((state) => ({
    sections: state.sections.map(s => s.id === sectionId ? { ...s, compartments: [...s.compartments, compartment] } : s)
  })),
  removeCompartment: (sectionId, compartmentId) => set((state) => ({
    sections: state.sections.map(s => s.id === sectionId ? { ...s, compartments: s.compartments.filter(c => c.id !== compartmentId) } : s)
  })),
  updateCompartment: (sectionId, compartmentId, updates, targetSectionId) => set((state) => {
    // If we're moving it to a new section entirely
    if (targetSectionId && targetSectionId !== sectionId) {
      const sourceSection = state.sections.find(s => s.id === sectionId);
      const compTarget = sourceSection?.compartments.find(c => c.id === compartmentId);
      if (!compTarget) return state;

      const updatedComp = { ...compTarget, ...updates };

      return {
        sections: state.sections.map(s => {
          if (s.id === sectionId) {
            return { ...s, compartments: s.compartments.filter(c => c.id !== compartmentId) };
          }
          if (s.id === targetSectionId) {
            return { ...s, compartments: [...s.compartments, updatedComp] };
          }
          return s;
        })
      };
    }

    // Otherwise, just update in place
    return {
      sections: state.sections.map(s => s.id === sectionId
        ? { ...s, compartments: s.compartments.map(c => c.id === compartmentId ? { ...c, ...updates } : c) }
        : s
      )
    };
  }),
  toggleOpen: (id) => set((state) => ({
    openStates: { ...state.openStates, [id]: !state.openStates[id] }
  })),
  setAllOpen: (isOpen) => set((state) => {
    const newStates: Record<string, boolean> = {};
    if (state.globalDoorType === 'hinged') {
      newStates['global-door-left'] = isOpen;
      newStates['global-door-right'] = isOpen;
    } else if (state.globalDoorType === 'sliding') {
      newStates['global-door-slide-0'] = isOpen;
      newStates['global-door-slide-1'] = isOpen;
    }

    state.sections.forEach(s => {
      s.compartments.forEach(c => {
        if (c.type.startsWith('drawer') || c.type.startsWith('basket_') || c.type === 'insert_jewelry') {
          newStates[`${s.id}-${c.id}`] = isOpen;
        }
      });
    });
    return { openStates: newStates };
  }),
  randomize: () => set((state) => {
    // We categorize the available items to pull from randomly without repeating
    const rods = ['hanging_rail', 'trouser_rack'];
    const shelves = ['storage_shelf', 'shoe_shelf'];
    const drawers = ['drawer_compact', 'drawer_solid', 'drawer_glass_front', 'drawer_framed', 'drawer_framed_glass'];
    const organizers = ['sliding_tray', 'sliding_tray_organizer', 'sliding_tray_mat', 'sliding_tray_divider', 'drawer_organizer_set_6'];
    const baskets = ['basket_wire', 'basket_solid', 'fabric_shoe_box_2', 'fabric_case_medium', 'fabric_case_large', 'foldable_shoe_box_4', 'underbed_case'];

    const newSections: Section[] = Array.from({ length: state.numSections }).map((_, i) => {
      // Create a unique layout for each section
      const layoutItems: any[] = [];
      const usedTypes = new Set<string>();

      const addUniqueItem = (category: string[], posY: number, heightRatio: number) => {
        const available = category.filter(t => !usedTypes.has(t));
        if (available.length > 0) {
          const type = available[Math.floor(Math.random() * available.length)];
          usedTypes.add(type);
          layoutItems.push({ type, posY, heightRatio });
        }
      };

      // Always top shelf
      layoutItems.push({ type: 'storage_shelf', posY: 0.9, heightRatio: 0.05 });
      usedTypes.add('storage_shelf');

      // Usually a hanging rod
      if (Math.random() > 0.2) {
         addUniqueItem(rods, 0.82, 0.05);
      }

      // Middle divider
      layoutItems.push({ type: 'storage_shelf', posY: 0.5, heightRatio: 0.05 });

      // Lower section layout logic
      const style = Math.random();

      if (style < 0.3) {
        // Drawer stack
        addUniqueItem(drawers, 0.40, 0.075);
        addUniqueItem(drawers, 0.28, 0.075);
        addUniqueItem(drawers, 0.16, 0.075);
      } else if (style < 0.6) {
        // Organizers and Baskets
        addUniqueItem(organizers, 0.42, 0.05);
        addUniqueItem(organizers, 0.35, 0.05);
        addUniqueItem(baskets, 0.20, 0.1);
        addUniqueItem(baskets, 0.08, 0.1);
      } else if (style < 0.8) {
        // Drawers + Organizers
        addUniqueItem(drawers, 0.40, 0.075);
        addUniqueItem(organizers, 0.25, 0.05);
        addUniqueItem(baskets, 0.1, 0.1);
      } else {
        // Shelf tower
        layoutItems.push({ type: 'storage_shelf', posY: 0.35, heightRatio: 0.05 });
        layoutItems.push({ type: 'storage_shelf', posY: 0.20, heightRatio: 0.05 });
        addUniqueItem(baskets, 0.08, 0.1);
      }

      // Bottom rack/shoe/case
      if (Math.random() > 0.5 && !usedTypes.has('shoe_shelf') && !usedTypes.has('underbed_case')) {
         addUniqueItem([...shelves, ...baskets].filter(b => b.includes('shoe') || b.includes('case')), 0.02, 0.05);
      } else if (!usedTypes.has('drawer_base_mat')) {
         layoutItems.push({ type: 'drawer_base_mat', posY: 0.01, heightRatio: 0.02 });
      }

      // Convert layout blueprints into Compartment objects
      const compartments: Compartment[] = layoutItems.map((item, j) => ({
        id: `c${Date.now()}-${i}-${j}`,
        type: item.type as CompartmentType,
        posY: item.posY,
        heightRatio: item.heightRatio
      }));

      return {
        id: `s${Date.now()}-${i}`,
        compartments
      };
    });

    return {
      sections: newSections,
      openStates: {},
    };
  }),
  reset: () => set({
    width: 6,
    height: 8,
    depth: 2,
    cabinetFinish: 'matte',
    doorFinish: 'matte',
    drawerFinish: 'matte',
    interiorFinish: 'matte',
    cabinetColor: '#F5F5F5',
    doorColor: '#F5F5F5',
    drawerColor: '#FFFFFF',
    interiorColor: '#FFFFFF',
    handleFinish: 'metallic',
    handleSize: 1.0,
    cabinetWoodPattern: 'oak',
    doorWoodPattern: 'oak',
    drawerWoodPattern: 'oak',
    interiorWoodPattern: 'oak',
    cabinetWoodTint: '#FFFFFF',
    doorWoodTint: '#FFFFFF',
    drawerWoodTint: '#FFFFFF',
    interiorWoodTint: '#FFFFFF',
    interiorProfileLights: false,
    doorMirror: false,
    doorMirrorLights: false,
    handleStyle: 'bar-tube',
    handleColor: '#D4AF37',
    sections: defaultSections,
    openStates: {},
  }),

  addGeneratedImages: (images) => set((state) => ({
    generatedImages: [...images, ...state.generatedImages]
  }))
}));
