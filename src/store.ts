import { create } from 'zustand';

export type FinishType = 'wood' | 'matte' | 'glossy';
export type DoorFinishType = FinishType | 'frosted_glass';
export type DrawerFinishType = FinishType | 'frosted_glass';
export type HandleType = 'bar' | 'knob' | 'edge' | 'hidden' | 'ring' | 'cup' | 't-bar' | 'bow' | 'recessed' | 'leather-pull' | 'modern-curve' | 'sleek-edge' | 'pill-bar' | 'classic-curve' | 'square-bar' | 'thin-bar' | 'modern-knob';
export type WoodPatternType = 'teak' | 'walnut' | 'oak' | 'mahogany' | 'sheesham';
export type SectionType = 'doors' | 'drawers';

export interface Section {
  id: string;
  type: SectionType;
  heightRatio: number;
  doorsType?: 'single' | 'double';
  shelves?: number;
}

interface CupboardState {
  step: 1 | 2;
  width: number;
  height: number;
  depth: number;
  
  cabinetFinish: FinishType;
  doorFinish: DoorFinishType;
  drawerFinish: DrawerFinishType;
  
  cabinetColor: string;
  doorColor: string;
  drawerColor: string;
  interiorColor: string;
  handleColor: string;
  
  cabinetWoodPattern: WoodPatternType;
  doorWoodPattern: WoodPatternType;
  drawerWoodPattern: WoodPatternType;
  
  handleStyle: HandleType;
  
  sections: Section[];
  openStates: Record<string, boolean>;
  
  setStep: (step: 1 | 2) => void;
  setDimensions: (width: number, height: number, depth: number) => void;
  
  setCabinetFinish: (finish: FinishType) => void;
  setDoorFinish: (finish: DoorFinishType) => void;
  setDrawerFinish: (finish: DrawerFinishType) => void;
  
  setCabinetColor: (color: string) => void;
  setDoorColor: (color: string) => void;
  setDrawerColor: (color: string) => void;
  setInteriorColor: (color: string) => void;
  setHandleColor: (color: string) => void;
  
  setCabinetWoodPattern: (pattern: WoodPatternType) => void;
  setDoorWoodPattern: (pattern: WoodPatternType) => void;
  setDrawerWoodPattern: (pattern: WoodPatternType) => void;
  
  setHandleStyle: (style: HandleType) => void;
  
  setSections: (sections: Section[]) => void;
  updateSection: (id: string, updates: Partial<Section>) => void;
  toggleOpen: (id: string) => void;
  setAllOpen: (isOpen: boolean) => void;
  randomize: () => void;
  reset: () => void;
}

const defaultSections: Section[] = [
  { id: 's1', type: 'doors', heightRatio: 5, doorsType: 'double', shelves: 2 },
  { id: 's2', type: 'drawers', heightRatio: 1 },
  { id: 's3', type: 'drawers', heightRatio: 1 },
  { id: 's4', type: 'drawers', heightRatio: 1 }
];

const COLORS = ['#ffffff', '#1a1a1a', '#8b5a2b', '#4a5568', '#e2e8f0', '#d4b589', '#5c4033', '#4a0e0e', '#2c3e50', '#8e44ad', '#27ae60', '#c0392b'];
const HANDLE_COLORS = ['#cccccc', '#ffd700', '#111111', '#b87333', '#e5e4e2'];
const FINISHES: FinishType[] = ['wood', 'matte', 'glossy'];
const DOOR_FINISHES: DoorFinishType[] = ['wood', 'matte', 'glossy', 'frosted_glass'];
const DRAWER_FINISHES: DrawerFinishType[] = ['wood', 'matte', 'glossy', 'frosted_glass'];
const WOOD_PATTERNS: WoodPatternType[] = ['teak', 'walnut', 'oak', 'mahogany', 'sheesham'];
const HANDLE_STYLES: HandleType[] = ['bar', 'knob', 'edge', 'hidden', 'ring', 'cup', 't-bar', 'bow', 'recessed', 'leather-pull', 'modern-curve', 'sleek-edge', 'pill-bar', 'classic-curve', 'square-bar', 'thin-bar', 'modern-knob'];

const randomItem = <T,>(arr: T[] | readonly T[]): T => arr[Math.floor(Math.random() * arr.length)];
const randomNumber = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

export const useStore = create<CupboardState>((set) => ({
  step: 1,
  width: 80,
  height: 200,
  depth: 50,
  
  cabinetFinish: 'matte',
  doorFinish: 'matte',
  drawerFinish: 'matte',
  
  cabinetColor: '#ffffff',
  doorColor: '#ffffff',
  drawerColor: '#ffffff',
  interiorColor: '#dddddd',
  handleColor: '#cccccc',
  
  cabinetWoodPattern: 'oak',
  doorWoodPattern: 'oak',
  drawerWoodPattern: 'oak',
  
  handleStyle: 'bar',
  
  sections: defaultSections,
  openStates: {},
  
  setStep: (step) => set({ step }),
  setDimensions: (width, height, depth) => set({ width, height, depth }),
  
  setCabinetFinish: (cabinetFinish) => set({ cabinetFinish }),
  setDoorFinish: (doorFinish) => set({ doorFinish }),
  setDrawerFinish: (drawerFinish) => set({ drawerFinish }),
  
  setCabinetColor: (cabinetColor) => set({ cabinetColor }),
  setDoorColor: (doorColor) => set({ doorColor }),
  setDrawerColor: (drawerColor) => set({ drawerColor }),
  setInteriorColor: (interiorColor) => set({ interiorColor }),
  setHandleColor: (handleColor) => set({ handleColor }),
  
  setCabinetWoodPattern: (cabinetWoodPattern) => set({ cabinetWoodPattern }),
  setDoorWoodPattern: (doorWoodPattern) => set({ doorWoodPattern }),
  setDrawerWoodPattern: (drawerWoodPattern) => set({ drawerWoodPattern }),
  
  setHandleStyle: (handleStyle) => set({ handleStyle }),
  
  setSections: (sections) => set({ sections }),
  updateSection: (id, updates) => set((state) => ({
    sections: state.sections.map(s => s.id === id ? { ...s, ...updates } : s)
  })),
  toggleOpen: (id) => set((state) => ({
    openStates: { ...state.openStates, [id]: !state.openStates[id] }
  })),
  setAllOpen: (isOpen) => set((state) => {
    const newStates: Record<string, boolean> = {};
    state.sections.forEach(s => {
      if (s.type === 'doors') {
        if (s.doorsType === 'double') {
          newStates[`${s.id}-left`] = isOpen;
          newStates[`${s.id}-right`] = isOpen;
        } else {
          newStates[`${s.id}-left`] = isOpen;
        }
      } else {
        newStates[s.id] = isOpen;
      }
    });
    return { openStates: newStates };
  }),
  randomize: () => set((state) => {
    const width = randomNumber(50, 120);
    const height = randomNumber(150, 250);
    const depth = randomNumber(40, 60);

    const numSections = randomNumber(1, 3);
    const newSections: Section[] = [];
    const drawerRatio = randomNumber(1, 2);

    for (let i = 0; i < numSections; i++) {
      const type = randomItem(['doors', 'drawers'] as SectionType[]);
      if (type === 'doors') {
        newSections.push({
          id: `s${Date.now()}-${i}`,
          type: 'doors',
          heightRatio: randomNumber(3, 6),
          doorsType: width < 70 ? 'single' : randomItem(['single', 'double']),
          shelves: randomNumber(0, 3),
        });
      } else {
        newSections.push({
          id: `s${Date.now()}-${i}`,
          type: 'drawers',
          heightRatio: drawerRatio,
        });
      }
    }
    
    const sharedColor = randomItem(COLORS);
    const sharedFinish = randomItem(DOOR_FINISHES);
    const sharedWood = randomItem(WOOD_PATTERNS);

    return {
      width,
      height,
      depth,
      cabinetFinish: randomItem(FINISHES),
      doorFinish: sharedFinish,
      drawerFinish: sharedFinish,
      cabinetColor: randomItem(COLORS),
      doorColor: sharedColor,
      drawerColor: sharedColor,
      interiorColor: randomItem(COLORS),
      handleColor: randomItem(HANDLE_COLORS),
      cabinetWoodPattern: randomItem(WOOD_PATTERNS),
      doorWoodPattern: sharedWood,
      drawerWoodPattern: sharedWood,
      handleStyle: randomItem(HANDLE_STYLES),
      sections: newSections,
      openStates: {},
    };
  }),
  reset: () => set({
    width: 80,
    height: 200,
    depth: 50,
    cabinetFinish: 'matte',
    doorFinish: 'matte',
    drawerFinish: 'matte',
    cabinetColor: '#ffffff',
    doorColor: '#ffffff',
    drawerColor: '#ffffff',
    interiorColor: '#dddddd',
    handleColor: '#cccccc',
    cabinetWoodPattern: 'oak',
    doorWoodPattern: 'oak',
    drawerWoodPattern: 'oak',
    handleStyle: 'bar',
    sections: defaultSections,
    openStates: {},
  }),
}));
