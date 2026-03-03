import React from 'react';
import { useStore } from '../store';
import { PaintBucket, Layers, DoorClosed, LayoutList, MoveHorizontal, Target, Pipette, Lightbulb, AppWindow } from 'lucide-react';

const EXT_COLORS = [
  { hex: '#F5F5F5', name: 'Frost White' },
  { hex: '#E8E6E1', name: 'Ivory Mist' },
  { hex: '#D9D9D6', name: 'Soft Pearl Grey' },
  { hex: '#A8A9AD', name: 'Urban Grey' },
  { hex: '#5F6368', name: 'Slate Grey' },
  { hex: '#2F2F2F', name: 'Matte Charcoal' },
  { hex: '#1C1C1C', name: 'Deep Black' },
  { hex: '#8B6F47', name: 'Teak Brown' },
  { hex: '#6B4F3A', name: 'Walnut Brown' },
  { hex: '#5A3E36', name: 'Mahogany' },
  { hex: '#3F4A3C', name: 'Olive Green' },
  { hex: '#2F3E46', name: 'Forest Slate' },
  { hex: '#1F2A44', name: 'Navy Blue' },
  { hex: '#6D6875', name: 'Dusty Lavender Grey' },
  { hex: '#B08968', name: 'Warm Mocha' }
];

const INT_COLORS = [
  { hex: '#FFFFFF', name: 'Pure White' },
  { hex: '#FAF9F6', name: 'Off White' },
  { hex: '#F0EDE5', name: 'Linen Cream' },
  { hex: '#EDEADE', name: 'Soft Beige' },
  { hex: '#E3E4E2', name: 'Light Ash' },
  { hex: '#DAD7CD', name: 'Sand Beige' },
  { hex: '#CFCFC4', name: 'Warm Grey' },
  { hex: '#BFC0C0', name: 'Cool Grey' },
  { hex: '#E6D5C3', name: 'Light Oak' },
  { hex: '#D7B899', name: 'Pale Wood' },
  { hex: '#F2EFEA', name: 'Mist White' },
  { hex: '#EAE0D5', name: 'Blush Beige' },
  { hex: '#D6CCC2', name: 'Soft Taupe' },
  { hex: '#C9ADA7', name: 'Dusty Blush' },
  { hex: '#C9ADA7', name: 'Dusty Blush' },
  { hex: '#F8F4E3', name: 'Warm Ivory' }
];

const FROSTED_GLASS_COLORS = [
  { hex: '#F4F6F7', name: 'Pure Frost' },
  { hex: '#EDEFF1', name: 'Soft Ice' },
  { hex: '#E3E7EA', name: 'Mist Grey' },
  { hex: '#DDE1E4', name: 'Smoke White' },
  { hex: '#D6DBDF', name: 'Silver Frost' },
  { hex: '#C8CDD2', name: 'Light Steel Frost' },
  { hex: '#BFC5CA', name: 'Cool Grey Frost' },
  { hex: '#B8C4CE', name: 'Frosted Blue' },
  { hex: '#9FB4C0', name: 'Icy Blue Grey' },
  { hex: '#A3B18A', name: 'Frosted Sage' },
  { hex: '#8A817C', name: 'Frosted Taupe' },
  { hex: '#7F8C8D', name: 'Smoky Grey' },
  { hex: '#6E7B8B', name: 'Steel Blue Frost' },
  { hex: '#5E6472', name: 'Slate Frost' },
  { hex: '#4A4E69', name: 'Midnight Frost' }
];

const HANDLE_MATTE_COLORS = [
  { hex: '#1C1C1C', name: 'Matte Black' },
  { hex: '#2F2F2F', name: 'Charcoal Black' },
  { hex: '#4A4A4A', name: 'Graphite' },
  { hex: '#6E6E6E', name: 'Slate Grey' },
  { hex: '#8A8D8F', name: 'Brushed Steel Matte' },
  { hex: '#A67C52', name: 'Matte Brass' },
  { hex: '#8B6F47', name: 'Antique Bronze' },
  { hex: '#5C4033', name: 'Dark Coffee' },
  { hex: '#3E3E3E', name: 'Gunmetal Matte' },
  { hex: '#B08D57', name: 'Satin Gold' }
];

const HANDLE_METALLIC_COLORS = [
  { hex: '#D4AF37', name: 'Gold' },
  { hex: '#C9B037', name: 'Royal Gold' },
  { hex: '#B87333', name: 'Copper' },
  { hex: '#CD7F32', name: 'Bronze' },
  { hex: '#C0C0C0', name: 'Silver' },
  { hex: '#E5E4E2', name: 'Platinum' },
  { hex: '#BCC6CC', name: 'Chrome' },
  { hex: '#A8A9AD', name: 'Stainless Steel' },
  { hex: '#6D6F71', name: 'Gunmetal' },
  { hex: '#996515', name: 'Antique Gold' },
  { hex: '#B76E79', name: 'Rose Gold' },
  { hex: '#C08081', name: 'Soft Rose Gold' },
  { hex: '#AA6C73', name: 'Deep Rose Gold' },
  { hex: '#A88F5A', name: 'Purple Gold' },
  { hex: '#9C7C38', name: 'Antique Purple Gold' },
  { hex: '#C2A14A', name: 'Royal Purple Gold' },
  { hex: '#8A9BA8', name: 'Titanium Blue' },
  { hex: '#6E7F8D', name: 'Brushed Titanium' },
  { hex: '#5B6D7A', name: 'Gunmetal Blue' }
];

const HANDLE_GLOSSY_COLORS = [
  { hex: '#000000', name: 'Piano Black' },
  { hex: '#FFFFFF', name: 'Gloss White' },
  { hex: '#2B2D42', name: 'Gloss Navy' },
  { hex: '#1B263B', name: 'Midnight Blue' },
  { hex: '#4F5D75', name: 'Steel Blue' },
  { hex: '#7B2CBF', name: 'Royal Purple' },
  { hex: '#C21807', name: 'Deep Red' },
  { hex: '#006D5B', name: 'Emerald Teal' },
  { hex: '#3A0CA3', name: 'Electric Indigo' },
  { hex: '#B5179E', name: 'Gloss Magenta' }
];

const WOOD_IMAGES: Record<string, string> = {
  teak: '/images/wood finishes/teak.png',
  walnut: '/images/wood finishes/walnut.png',
  oak: '/images/wood finishes/oak.png',
  mahogany: '/images/wood finishes/Mahogany.png',
  sheesham: '/images/wood finishes/sheesham.png',
};
const WOOD_NAMES = ['teak', 'walnut', 'oak', 'mahogany', 'sheesham'] as const;

const KNOB_STYLES = [
  { id: 'knob-round', label: 'Round' },
  { id: 'knob-square', label: 'Square' },
  { id: 'knob-cylinder', label: 'Cylinder' },
  { id: 'knob-cone', label: 'Cone' },
  { id: 'knob-hexagon', label: 'Hexagon' }
];

const BAR_STYLES = [
  { id: 'bar-tube', label: 'Tube' },
  { id: 'bar-flat', label: 'Flat' },
  { id: 'bar-square', label: 'Square' },
  { id: 'bar-pill', label: 'Pill' },
  { id: 'bar-bow', label: 'Bow' },
  { id: 'bar-t-tube', label: 'T-Bar Tube' },
  { id: 'bar-t-square', label: 'T-Bar Sq' },
  { id: 'bar-chamfered', label: 'Chamfered' },
  { id: 'bar-modern-drop', label: 'Modern Drop' }
];

const EDGE_STYLES = [
  { id: 'edge-flat', label: 'Flat Edge' },
  { id: 'edge-j-profile', label: 'J Profile' },
  { id: 'edge-c-profile', label: 'C Profile' },
  { id: 'edge-angled', label: 'Angled Edge' },
  { id: 'edge-minimal', label: 'Minimal Edge' }
];

function ColorRow({ colors, currentColor, onChange }: { colors: {hex:string, name:string}[], currentColor: string, onChange: (c: string) => void }) {
  // Check if current color is custom
  const isCustom = !colors.find(c => c.hex.toLowerCase() === currentColor.toLowerCase());

  return (
    <div className="flex flex-wrap gap-2">
      {colors.map((c) => (
        <button key={c.hex} onClick={() => onChange(c.hex)} title={c.name}
          className={`w-8 h-8 rounded-full border-2 transition-transform cursor-pointer ${!isCustom && currentColor.toLowerCase() === c.hex.toLowerCase() ? 'border-[#075e54] scale-110 shadow-sm' : 'border-transparent opacity-80 hover:opacity-100'}`}
          style={{ backgroundColor: c.hex }} />
      ))}
      {/* Custom Color input */}
      <div className="w-8 h-8 flex items-center justify-center rounded-full overflow-hidden border-2 border-transparent hover:border-gray-300 relative shadow-sm transition-all" title="Custom Color" style={{ backgroundColor: isCustom ? currentColor : '#f3f4f6' }}>
        <Pipette className={`w-4 h-4 pointer-events-none z-10 ${isCustom ? 'text-white mix-blend-difference' : 'text-gray-500'}`} />
        <input
          type="color"
          value={currentColor}
          onChange={(e) => onChange(e.target.value)}
          className="absolute -inset-2 w-12 h-12 cursor-pointer opacity-0"
        />
      </div>
    </div>
  );
}

function WoodPatternSelector({
  value,
  onChange,
  tintValue,
  onTintChange,
  onForceWoodFinish
}: {
  value: string;
  onChange: (w: typeof WOOD_NAMES[number]) => void;
  tintValue: string;
  onTintChange: (c: string) => void;
  onForceWoodFinish: () => void;
}) {
  return (
    <div className="mt-4 pt-4 border-t border-gray-100">
      <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Wood Pattern Grain</label>
      <div className="flex gap-2 flex-wrap mb-3">
        {WOOD_NAMES.map((w) => (
          <button
            key={w}
            onClick={() => { onChange(w); onForceWoodFinish(); }}
            title={w.charAt(0).toUpperCase() + w.slice(1)}
            className={`w-12 h-12 rounded-lg border-2 overflow-hidden transition-all cursor-pointer ${value === w ? 'border-[#075e54] scale-110 shadow-md' : 'border-transparent opacity-70 hover:opacity-100'}`}
          >
            <img src={WOOD_IMAGES[w]} alt={w} className="w-full h-full object-cover" />
          </button>
        ))}
      </div>

      <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Wood Tint Overlay</label>
      <div className="flex items-center gap-2">
        <button onClick={() => onTintChange('#FFFFFF')} className={`w-8 h-8 rounded-full border-2 transition-transform ${tintValue === '#FFFFFF' ? 'border-[#075e54] scale-110' : 'border-gray-200 opacity-80'} flex items-center justify-center bg-white`} title="Clear (No Tint)"><div className="w-full h-0.5 bg-red-400 rotate-45"></div></button>
        <button onClick={() => onTintChange('#D9B382')} className={`w-8 h-8 rounded-full border-2 transition-transform ${tintValue === '#D9B382' ? 'border-[#075e54] scale-110' : 'border-transparent opacity-80'}`} style={{ backgroundColor: '#D9B382' }} title="Honey" />
        <button onClick={() => onTintChange('#8B4513')} className={`w-8 h-8 rounded-full border-2 transition-transform ${tintValue === '#8B4513' ? 'border-[#075e54] scale-110' : 'border-transparent opacity-80'}`} style={{ backgroundColor: '#8B4513' }} title="Cherry" />
        <button onClick={() => onTintChange('#3F2A1D')} className={`w-8 h-8 rounded-full border-2 transition-transform ${tintValue === '#3F2A1D' ? 'border-[#075e54] scale-110' : 'border-transparent opacity-80'}`} style={{ backgroundColor: '#3F2A1D' }} title="Espresso" />

        <div className="w-px h-6 bg-gray-200 mx-1"></div>
        <div className="w-8 h-8 rounded-full overflow-hidden border-2 border-transparent hover:border-gray-300 relative" title="Custom Tint">
          <input type="color" value={tintValue} onChange={(e) => onTintChange(e.target.value)} className="absolute -inset-2 w-12 h-12 cursor-pointer" />
        </div>
      </div>
    </div>
  );
}

function SectionCard({ title, icon: Icon, children }: { title: string; icon: any; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden mb-4 shrink-0">
      <div className="w-full px-5 py-4 flex items-center justify-between bg-gray-50/50">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-white rounded-lg shadow-sm text-[#075e54]">
            <Icon className="w-4 h-4" />
          </div>
          <span className="font-bold text-gray-800 tracking-tight">{title}</span>
        </div>
      </div>
      <div className="p-5 border-t border-gray-100 space-y-5">{children}</div>
    </div>
  );
}

export function StyleStep() {
  const {
    cabinetFinish, doorFinish, drawerFinish, interiorFinish,
    cabinetColor, doorColor, drawerColor, interiorColor,
    cabinetWoodPattern, doorWoodPattern, drawerWoodPattern, interiorWoodPattern,
    cabinetWoodTint, doorWoodTint, drawerWoodTint, interiorWoodTint,
    interiorProfileLights, doorMirror, doorMirrorLights, lightTemperature,
    handleStyle, handleColor, handleFinish, handleSize,
    setCabinetFinish, setDoorFinish, setDrawerFinish, setInteriorFinish,
    setCabinetColor, setDoorColor, setDrawerColor, setInteriorColor,
    setCabinetWoodPattern, setDoorWoodPattern, setDrawerWoodPattern, setInteriorWoodPattern,
    setCabinetWoodTint, setDoorWoodTint, setDrawerWoodTint, setInteriorWoodTint,
    setInteriorProfileLights, setDoorMirror, setDoorMirrorLights, setLightTemperature,
    setHandleStyle, setHandleColor, setHandleFinish, setHandleSize,
    sections, updateSection
  } = useStore();

  const currentHandleColorArray = handleFinish === 'matte' ? HANDLE_MATTE_COLORS : handleFinish === 'glossy' ? HANDLE_GLOSSY_COLORS : HANDLE_METALLIC_COLORS;

  return (
    // Removed specific height boundaries and flex constraints so it scrolls naturally
    <div className="flex flex-col pb-10 gap-2">

      {/* ── CABINET ── */}
      <SectionCard title="Cabinet Body" icon={Layers}>
        <div>
          <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">Surface Finish</label>
          <div className="flex gap-2">
            {(['matte', 'glossy', 'metallic', 'wood'] as const).map((f) => (
              <button key={f} onClick={() => setCabinetFinish(f)}
                className={`flex-1 py-2 rounded-xl text-xs font-bold capitalize transition-all cursor-pointer ${cabinetFinish === f ? 'bg-[#075e54] text-white shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                {f}
              </button>
            ))}
          </div>
        </div>
        {cabinetFinish !== 'wood' && (
          <div>
            <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">Color</label>
            <ColorRow colors={EXT_COLORS} currentColor={cabinetColor} onChange={setCabinetColor} />
          </div>
        )}
        {cabinetFinish === 'wood' && (
          <WoodPatternSelector
            value={cabinetWoodPattern} onChange={setCabinetWoodPattern}
            tintValue={cabinetWoodTint} onTintChange={setCabinetWoodTint}
            onForceWoodFinish={() => setCabinetFinish('wood')}
          />
        )}
      </SectionCard>

      {/* ── DOORS ── */}
      <SectionCard title="Doors" icon={DoorClosed}>
        <div>
          <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">Surface Finish</label>
          <div className="flex flex-wrap gap-2">
            {(['matte', 'glossy', 'metallic', 'wood', 'frosted_glass'] as const).map((f) => (
              <button key={f} onClick={() => setDoorFinish(f)}
                className={`flex-1 min-w-[30%] py-2 rounded-xl text-xs font-bold capitalize transition-all cursor-pointer ${doorFinish === f ? 'bg-[#075e54] text-white shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                {f.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>
        {(doorFinish !== 'wood') && (
          <div>
            <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">Color</label>
            <ColorRow colors={doorFinish === 'frosted_glass' ? FROSTED_GLASS_COLORS : EXT_COLORS} currentColor={doorColor} onChange={setDoorColor} />
          </div>
        )}
        {doorFinish === 'wood' && (
          <WoodPatternSelector
            value={doorWoodPattern} onChange={setDoorWoodPattern}
            tintValue={doorWoodTint} onTintChange={setDoorWoodTint}
            onForceWoodFinish={() => setDoorFinish('wood')}
          />
        )}

        <div className="pt-4 mt-4 border-t border-gray-100 flex flex-col gap-3">
          <label className="flex items-center justify-between cursor-pointer group">
            <div className="flex items-center gap-2 mb-1">
              <AppWindow className="w-4 h-4 text-gray-400" />
              <span className="text-sm font-semibold text-gray-700">Mirror Panels</span>
            </div>
            <div className={`w-10 h-6 rounded-full p-1 transition-colors flex-shrink-0 ${doorMirror ? 'bg-[#075e54]' : 'bg-gray-200'}`} onClick={() => setDoorMirror(!doorMirror)}>
              <div className={`w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${doorMirror ? 'translate-x-4' : 'translate-x-0'}`} />
            </div>
          </label>

          {doorMirror && (
            <div className="flex flex-col gap-3 mt-2">
              <label className="flex items-center justify-between cursor-pointer group pl-6">
                <div className="flex items-center gap-2">
                  <Lightbulb className="w-4 h-4 text-gray-400 group-hover:text-amber-500 transition-colors"/>
                  <span className="text-sm font-semibold text-gray-700">Mirror Profile Lights</span>
                </div>
                <div className={`w-10 h-6 rounded-full p-1 transition-colors flex-shrink-0 ${doorMirrorLights ? 'bg-amber-500' : 'bg-gray-200'}`} onClick={() => setDoorMirrorLights(!doorMirrorLights)}>
                  <div className={`w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${doorMirrorLights ? 'translate-x-4' : 'translate-x-0'}`} />
                </div>
              </label>

              {doorMirrorLights && (
                <div className="pl-12 flex flex-col gap-2">
                  <span className="text-xs font-medium text-gray-500">Light Temperature</span>
                  <div className="flex bg-gray-100 p-1 rounded-xl">
                    {(['2000K', '4000K', '6000K'] as const).map((temp) => (
                      <button
                        key={temp}
                        onClick={() => setLightTemperature(temp)}
                        className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${lightTemperature === temp ? 'bg-amber-500 text-white shadow-sm' : 'text-gray-500 hover:text-gray-700 hover:bg-white/50'}`}
                      >
                        {temp === '2000K' ? 'Warm' : temp === '4000K' ? 'Natural' : 'Cool'} ({temp})
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </SectionCard>

      {/* ── DRAWERS ── */}
      <SectionCard title="Drawers" icon={LayoutList}>
        <div>
          <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">Surface Finish</label>
          <div className="flex flex-wrap gap-2">
            {(['matte', 'glossy', 'metallic', 'wood', 'frosted_glass'] as const).map((f) => (
              <button key={f} onClick={() => setDrawerFinish(f)}
                className={`flex-1 min-w-[30%] py-2 rounded-xl text-xs font-bold capitalize transition-all cursor-pointer ${drawerFinish === f ? 'bg-[#075e54] text-white shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                {f.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>
        {(drawerFinish !== 'wood') && (
          <div>
            <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">Color</label>
            <ColorRow colors={drawerFinish === 'frosted_glass' ? FROSTED_GLASS_COLORS : EXT_COLORS} currentColor={drawerColor} onChange={setDrawerColor} />
          </div>
        )}
        {drawerFinish === 'wood' && (
          <WoodPatternSelector
            value={drawerWoodPattern} onChange={setDrawerWoodPattern}
            tintValue={drawerWoodTint} onTintChange={setDrawerWoodTint}
            onForceWoodFinish={() => setDrawerFinish('wood')}
           />
        )}
      </SectionCard>

      {/* ── INTERIOR ── */}
      <SectionCard title="Interior Compartments" icon={PaintBucket}>
        <div>
          <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">Surface Finish</label>
          <div className="flex gap-2">
            {(['matte', 'glossy', 'wood'] as const).map((f) => (
              <button key={f} onClick={() => setInteriorFinish(f)}
                className={`flex-1 py-2 rounded-xl text-xs font-bold capitalize transition-all cursor-pointer ${interiorFinish === f ? 'bg-[#075e54] text-white shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                {f}
              </button>
            ))}
          </div>
        </div>
        {interiorFinish !== 'wood' && (
          <div>
            <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">Internal Color</label>
            <ColorRow colors={INT_COLORS} currentColor={interiorColor} onChange={setInteriorColor} />
          </div>
        )}
        {interiorFinish === 'wood' && (
          <WoodPatternSelector
            value={interiorWoodPattern} onChange={setInteriorWoodPattern}
            tintValue={interiorWoodTint} onTintChange={setInteriorWoodTint}
            onForceWoodFinish={() => setInteriorFinish('wood')}
          />
        )}

        <div className="pt-4 mt-4 border-t border-gray-100 flex flex-col gap-3">
          <label className="flex items-center justify-between cursor-pointer group">
            <div className="flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-gray-400 group-hover:text-amber-500 transition-colors"/>
              <span className="text-sm font-semibold text-gray-700">Interior Profile Lights</span>
            </div>
            <div className={`w-10 h-6 rounded-full p-1 transition-colors flex-shrink-0 ${interiorProfileLights ? 'bg-amber-500' : 'bg-gray-200'}`} onClick={() => setInteriorProfileLights(!interiorProfileLights)}>
              <div className={`w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${interiorProfileLights ? 'translate-x-4' : 'translate-x-0'}`} />
            </div>
          </label>

          {interiorProfileLights && (
            <div className="pl-6 flex flex-col gap-2">
              <span className="text-xs font-medium text-gray-500">Light Temperature</span>
              <div className="flex bg-gray-100 p-1 rounded-xl">
                {(['2000K', '4000K', '6000K'] as const).map((temp) => (
                  <button
                    key={temp}
                    onClick={() => setLightTemperature(temp)}
                    className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${lightTemperature === temp ? 'bg-amber-500 text-white shadow-sm' : 'text-gray-500 hover:text-gray-700 hover:bg-white/50'}`}
                  >
                    {temp === '2000K' ? 'Warm' : temp === '4000K' ? 'Natural' : 'Cool'} ({temp})
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </SectionCard>

      {/* ── HANDLES ── */}
      <SectionCard title="Handles & Knobs" icon={MoveHorizontal}>
        <div>
          <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">Select Handle</label>

          <button onClick={() => setHandleStyle('none')}
            className={`w-full mb-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${handleStyle === 'none' ? 'bg-[#075e54] text-white shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
            No Handle (Push to Open)
          </button>

          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1 mt-2">Knobs</label>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-2 mb-3">
            {KNOB_STYLES.map((s) => (
              <button key={s.id} onClick={() => setHandleStyle(s.id)}
                className={`py-1.5 rounded-lg text-[10px] font-semibold transition-all cursor-pointer border ${handleStyle === s.id ? 'bg-[#075e54]/10 text-[#075e54] border-[#075e54] shadow-sm' : 'bg-gray-50 text-gray-600 border-gray-100 hover:bg-gray-100'}`}>
                {s.label}
              </button>
            ))}
          </div>

          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Bars (Horiz./Vert.)</label>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-2 mb-3">
            {BAR_STYLES.map((s) => (
              <button key={s.id} onClick={() => setHandleStyle(s.id)}
                className={`py-1.5 rounded-lg text-[10px] font-semibold transition-all cursor-pointer border ${handleStyle === s.id ? 'bg-[#075e54]/10 text-[#075e54] border-[#075e54] shadow-sm' : 'bg-gray-50 text-gray-600 border-gray-100 hover:bg-gray-100'}`}>
                {s.label}
              </button>
            ))}
          </div>

          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Edge Profiles</label>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-2">
            {EDGE_STYLES.map((s) => (
              <button key={s.id} onClick={() => setHandleStyle(s.id)}
                className={`py-1.5 rounded-lg text-[10px] font-semibold transition-all cursor-pointer border ${handleStyle === s.id ? 'bg-[#075e54]/10 text-[#075e54] border-[#075e54] shadow-sm' : 'bg-gray-50 text-gray-600 border-gray-100 hover:bg-gray-100'}`}>
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {handleStyle !== 'none' && handleStyle !== 'recessed' && (
          <>
            {!handleStyle.startsWith('edge-') && (
              <div className="pt-2">
                <div className="flex justify-between items-end mb-1">
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider">{handleStyle.startsWith('bar-') ? 'Length Multiplier' : 'Size Multiplier'}</label>
                  <span className="text-xs font-bold text-[#075e54]">{handleSize.toFixed(1)}x</span>
                </div>
                <input type="range" min="0.5" max="2.0" step="0.1" value={handleSize} onChange={(e) => setHandleSize(Number(e.target.value))} className="w-full accent-[#075e54] cursor-pointer" />
              </div>
            )}

            <div>
              <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2 mt-4">Material Finish</label>
              <div className="flex gap-2 mb-4">
                {(['matte', 'metallic', 'glossy'] as const).map((f) => (
                  <button key={f} onClick={() => setHandleFinish(f)}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold capitalize transition-all cursor-pointer border ${handleFinish === f ? 'bg-[#075e54]/10 text-[#075e54] border-[#075e54] shadow-sm' : 'bg-gray-50 text-gray-600 border-transparent hover:bg-gray-100 hover:border-gray-200'}`}>
                    {f}
                  </button>
                ))}
              </div>

              <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">Handle Color</label>
              <ColorRow colors={currentHandleColorArray} currentColor={handleColor} onChange={setHandleColor} />
            </div>
          </>
        )}
      </SectionCard>
    </div>
  );
}
