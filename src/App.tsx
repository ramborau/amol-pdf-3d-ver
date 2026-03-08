/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, useRef, useState, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows, Bounds, Html } from '@react-three/drei';
import { useStore } from './store';
import { Cupboard3D } from './components/Cupboard3D';
import { StructureStep } from './components/StructureStep';
import { StyleStep } from './components/StyleStep';
import { RenderModal } from './components/RenderModal';
import { DimensionsOverlay } from './components/DimensionsOverlay';
import { GenerateStep } from './components/GenerateStep';
import { Maximize, Camera, Box, Shuffle, RotateCcw,
  Save, Share2, LockOpen, Lock, ShoppingCart, Image as ImageIcon, Loader2, Lightbulb, LightbulbOff
} from 'lucide-react';
import { EffectComposer, Bloom } from '@react-three/postprocessing';

const BG_OPTIONS = [
  { label: 'White', color: '#ffffff' },
  { label: 'Light Gray', color: '#e5e7eb' },
  { label: 'Mid Gray', color: '#9ca3af' },
  { label: 'Dark Gray', color: '#374151' },
];

function CanvasLoader() {
  return (
    <Html center>
      <div className="flex flex-col items-center justify-center p-8 bg-white/90 backdrop-blur-md rounded-2xl shadow-xl border border-gray-100">
        <Loader2 className="w-12 h-12 text-[#075e54] animate-spin mb-4" />
        <h3 className="text-lg font-bold text-gray-800">Loading Studio...</h3>
        <p className="text-sm text-gray-500 mt-1 text-center max-w-[200px]">Preparing high-quality 3D textures and materials</p>
      </div>
    </Html>
  );
}

function calcPrice(state: ReturnType<typeof useStore.getState>) {
  const { width, height, depth, sections, cabinetFinish, doorFinish, drawerFinish,
    cabinetWoodPattern, handleStyle } = state;

  const volumePrice = (width * height * depth) * 120; // 1ft³ roughly mapped or fixed pricing
  const sectionCount = sections.length;
  const doorSections = state.globalDoorType === 'none' ? 0 : 2; // Approximated
  const drawerSections = sections.reduce((acc, s) => acc + s.compartments.filter(c => c.type === 'drawer_solid').length, 0);

  const finishMultiplier =
    (cabinetFinish === 'glossy' ? 1.3 : cabinetFinish === 'wood' ? 1.4 : cabinetFinish === 'metallic' ? 1.5 : 1.0) *
    (doorFinish === 'glossy' ? 1.2 : doorFinish === 'wood' ? 1.3 : doorFinish === 'metallic' ? 1.4 : doorFinish === 'frosted_glass' ? 1.5 : 1.0) *
    (drawerFinish === 'glossy' ? 1.1 : drawerFinish === 'wood' ? 1.2 : drawerFinish === 'metallic' ? 1.3 : drawerFinish === 'frosted_glass' ? 1.4 : 1.0);

  const woodPremium = cabinetFinish === 'wood'
    ? ({ teak: 3500, walnut: 4500, oak: 3000, mahogany: 5000, sheesham: 2800 }[cabinetWoodPattern] || 0)
    : 0;

  const handlePremium = handleStyle === 'hidden' ? 0
    : handleStyle === 'leather-pull' ? 2500
    : handleStyle === 'modern-curve' || handleStyle === 'pill-bar' ? 1800
    : 800;

  const base = Math.round(volumePrice * finishMultiplier);
  const materialCost = Math.round(base * 0.45);
  const labourCost = Math.round(base * 0.30);
  const hardwareCost = Math.round(handlePremium + (sectionCount * 400));
  const finishCost = Math.round(base * 0.15);
  const woodExtra = Math.round(woodPremium);

  const subtotal = materialCost + labourCost + hardwareCost + finishCost + woodExtra;
  const gst = Math.round(subtotal * 0.18);
  const total = subtotal + gst;

  return {
    materialCost,
    labourCost,
    hardwareCost,
    finishCost,
    woodExtra,
    gst,
    total,
    doorSections,
    drawerSections
  };
}

function formatINR(n: number) {
  return '₹' + n.toLocaleString('en-IN');
}

function FloatingPricePanel({ pricing }: { pricing: ReturnType<typeof calcPrice> }) {
  return (
    <div className="absolute right-6 bottom-24 z-20 w-72 bg-white/95 backdrop-blur-md rounded-2xl shadow-xl border border-gray-200 overflow-hidden flex flex-col">
      <div className="p-4 bg-gradient-to-r from-[#075e54]/10 to-[#128c7e]/10 border-b border-gray-100 flex items-center justify-between">
        <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Estimate</span>
        <div className="text-xl font-extrabold text-[#075e54] tabular-nums tracking-tight">
          {formatINR(pricing.total)}
        </div>
      </div>
      <div className="p-4 space-y-2 text-xs">
        {[
          { label: 'Materials', value: pricing.materialCost },
          { label: 'Labour', value: pricing.labourCost },
          { label: 'Hardware', value: pricing.hardwareCost },
          { label: 'Finish', value: pricing.finishCost },
          ...(pricing.woodExtra > 0 ? [{ label: 'Premium Wood', value: pricing.woodExtra }] : []),
        ].map(row => (
          <div key={row.label} className="flex justify-between text-gray-600">
            <span>{row.label}</span>
            <span className="font-medium tabular-nums">{formatINR(row.value)}</span>
          </div>
        ))}
        <div className="flex justify-between text-amber-600 border-t border-gray-100 pt-2 mt-2">
          <span>GST (18%)</span>
          <span className="font-medium tabular-nums">{formatINR(pricing.gst)}</span>
        </div>
      </div>
      <div className="p-4 pt-1">
        <button className="w-full flex justify-center items-center gap-2 px-6 py-3 bg-[#075e54] text-white font-bold rounded-xl hover:bg-[#128c7e] transition-all shadow-lg shadow-[#128c7e]/30">
          <ShoppingCart className="w-4 h-4" />
          <span>Place Order</span>
        </button>
      </div>
    </div>
  );
}

function buildShareUrl(state: ReturnType<typeof useStore.getState>) {
  const params = new URLSearchParams({
    w: String(state.width),
    h: String(state.height),
    d: String(state.depth),
    cf: state.cabinetFinish,
    df: state.doorFinish,
    rf: state.drawerFinish,
    cc: encodeURIComponent(state.cabinetColor),
    dc: encodeURIComponent(state.doorColor),
    rc: encodeURIComponent(state.drawerColor),
    ic: encodeURIComponent(state.interiorColor),
    hc: encodeURIComponent(state.handleColor),
    cw: state.cabinetWoodPattern,
    dw: state.doorWoodPattern,
    rw: state.drawerWoodPattern,
    hs: state.handleStyle,
  });
  return `${window.location.origin}${window.location.pathname}?${params.toString()}`;
}

export default function App() {
  const storeState = useStore();
  const { step, setStep, setAllOpen, randomize, reset, generatedImages, addGeneratedImages, globalLightsOn, setGlobalLightsOn } = storeState;

  // RenderModal handles both 'generate' and 'view' modes
  // If we pass initialImages, it opens in gallery-only mode.
  // Otherwise, it takes dataUrl and generates new ones.
  const [renderModalState, setRenderModalState] = useState<{ isOpen: boolean, type: 'generate' | 'view', dataUrl?: string, activeIndex?: number }>({ isOpen: false, type: 'generate' });

  const [isAllOpen, setIsAllOpenLocal] = useState(false);
  const [canvasBg, setCanvasBg] = useState('#f3f4f6');
  const [shareUrl, setShareUrl] = useState('');
  const [showShareToast, setShowShareToast] = useState(false);
  const boundsRef = useRef<any>(null);
  const orbitRef = useRef<any>(null);

  const pricing = useMemo(() => calcPrice(storeState), [
    storeState.width, storeState.height, storeState.depth, storeState.sections,
    storeState.cabinetFinish, storeState.doorFinish, storeState.drawerFinish,
    storeState.cabinetWoodPattern, storeState.handleStyle
  ]);

  const handleCenter = () => {
    if (boundsRef.current) boundsRef.current.refresh().clip().fit();
    if (orbitRef.current) orbitRef.current.reset();
  };

  const startGenerating = () => {
    const canvas = document.querySelector('canvas');
    if (canvas) {
      setRenderModalState({ isOpen: true, type: 'generate', dataUrl: canvas.toDataURL('image/jpeg', 0.9) });
    }
  };

  const handleToggleLock = () => {
    const next = !isAllOpen;
    setIsAllOpenLocal(next);
    setAllOpen(next);
  };

  const handleSave = () => {
    const url = buildShareUrl(storeState);
    setShareUrl(url);
    navigator.clipboard.writeText(url).catch(() => {});
    setShowShareToast(true);
    setTimeout(() => setShowShareToast(false), 3000);
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50 font-sans overflow-hidden">

      <div className="flex flex-1 overflow-hidden">
        {/* ── Left Configuration Panel ── */}
        <div className="w-[38%] bg-white border-r border-gray-200 flex flex-col shadow-[10px_0_40px_rgba(0,0,0,0.05)] z-10 shrink-0 relative">
          <div className="p-5 border-b border-gray-100 flex items-center gap-3 shrink-0">
            <div className="w-10 h-10 bg-[#075e54] rounded-xl flex items-center justify-center text-white shadow-lg shadow-[#128c7e]/30">
              <Box className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 tracking-tight">Cupboard Studio</h1>
              <p className="text-xs text-[#128c7e] font-medium uppercase tracking-wider">Custom 3D Design</p>
            </div>
          </div>

          <div className="flex border-b border-gray-100 shrink-0">
            <button onClick={() => setStep(1)}
              className={`flex-1 py-4 text-xs font-semibold uppercase tracking-wider transition-colors ${step === 1 ? 'text-[#075e54] border-b-2 border-[#075e54] bg-[#075e54]/5' : 'text-gray-500 hover:bg-gray-50'}`}>
              1. Structure
            </button>
            <button onClick={() => setStep(2)}
              className={`flex-1 py-4 text-xs font-semibold uppercase tracking-wider transition-colors ${step === 2 ? 'text-[#075e54] border-b-2 border-[#075e54] bg-[#075e54]/5' : 'text-gray-500 hover:bg-gray-50'}`}>
              2. Styling
            </button>
            <button onClick={() => setStep(3)}
              className={`flex-1 py-4 text-xs font-semibold uppercase tracking-wider transition-colors ${step === 3 ? 'text-[#075e54] border-b-2 border-[#075e54] bg-[#075e54]/5' : 'text-gray-500 hover:bg-gray-50'}`}>
              3. Generate
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-5">
            {step === 1 ? <StructureStep /> : step === 2 ? <StyleStep /> : <GenerateStep />}
          </div>

          <div className="p-4 border-t border-gray-100 shrink-0 bg-gray-50 flex gap-2">
            <button onClick={randomize}
              className="flex-1 flex items-center justify-center gap-2 py-3 bg-white border border-gray-200 text-gray-700 font-semibold rounded-xl hover:bg-gray-100 transition-colors shadow-sm text-sm">
              <Shuffle className="w-4 h-4" />
              Randomize
            </button>
            <button onClick={reset}
              className="flex items-center justify-center gap-2 px-4 py-3 bg-white border border-gray-200 text-gray-700 font-semibold rounded-xl hover:bg-gray-100 transition-colors shadow-sm"
              title="Reset to Default">
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* ── 3D Viewport ── */}
        <div className="flex-1 relative" style={{ background: `linear-gradient(135deg, ${canvasBg}dd, ${canvasBg}99)` }}>
          <DimensionsOverlay />

          <div className="absolute top-4 right-4 z-20 flex items-center gap-1.5 bg-white/80 backdrop-blur-md p-1.5 rounded-xl shadow border border-gray-200">
            {BG_OPTIONS.map(opt => (
              <button
                key={opt.color}
                title={opt.label}
                onClick={() => setCanvasBg(opt.color)}
                className={`w-6 h-6 rounded-lg border-2 transition-all ${canvasBg === opt.color ? 'border-[#075e54] scale-110' : 'border-transparent hover:border-gray-400'}`}
                style={{ background: `linear-gradient(135deg, ${opt.color}, ${opt.color}aa)` }}
              />
            ))}
          </div>

          <Canvas gl={{ preserveDrawingBuffer: true }} shadows="soft" camera={{ position: [60, 160, 250], fov: 35 }}>
            <color attach="background" args={[canvasBg]} />
            <ambientLight intensity={0.3} />
            <directionalLight
              castShadow
              position={[80, 300, 200]}
              intensity={1.2}
              shadow-mapSize={[2048, 2048]}
              shadow-bias={-0.0005}
              shadow-camera-left={-400}
              shadow-camera-right={400}
              shadow-camera-top={400}
              shadow-camera-bottom={-100}
              shadow-camera-near={1}
              shadow-camera-far={800}
            />
            <directionalLight position={[-100, 150, 200]} intensity={0.2} />

            <Suspense fallback={<CanvasLoader />}>
              {/* @ts-ignore */}
              <Bounds fit clip observe margin={1.4} ref={boundsRef}>
                <Cupboard3D />
              </Bounds>
              <Environment files="/images/bedroom-reflection.jpg" background={false} />
              <ContactShadows position={[0, -0.1, 0]} opacity={0.5} scale={600} blur={2} far={200} resolution={1024} />
              <EffectComposer>
                <Bloom luminanceThreshold={1} mipmapBlur intensity={1.0} />
              </EffectComposer>
            </Suspense>

            <OrbitControls
              ref={orbitRef}
              makeDefault
              minPolarAngle={0.4}
              maxPolarAngle={Math.PI / 2.15}
              minAzimuthAngle={-Math.PI / 3}
              maxAzimuthAngle={Math.PI / 3}
              minDistance={180}
              maxDistance={380}
              enablePan={false}
            />
          </Canvas>

          {/* Generated Gallery Thumbnails */}
          {generatedImages.length > 0 && (
            <div className="absolute top-20 right-4 z-20 flex flex-col gap-2 p-2 bg-white/60 backdrop-blur-md rounded-2xl shadow-lg border border-gray-200 w-24">
              <div className="text-[10px] font-bold text-gray-500 uppercase text-center mb-1 flex items-center justify-center gap-1">
                <ImageIcon className="w-3 h-3 text-[#128c7e]" />
                Gallery
              </div>
              <button
                onClick={() => setRenderModalState({ isOpen: true, type: 'view', activeIndex: 0 })}
                className="w-full aspect-square rounded-xl overflow-hidden border-2 border-transparent hover:border-[#128c7e] hover:scale-105 transition-all shadow-sm relative group cursor-pointer"
              >
                <img src={generatedImages[0]} alt="View Gallery" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
                <div className="absolute bottom-1 right-1 bg-black/70 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-md backdrop-blur-sm">
                  {generatedImages.length}
                </div>
              </button>
            </div>
          )}

          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-white/90 backdrop-blur-md p-2 rounded-2xl shadow-lg border border-gray-200 z-20">
            <button onClick={handleCenter}
              className="p-3 text-gray-700 hover:bg-gray-100 rounded-xl transition-colors" title="Center & Fit Design">
              <Maximize className="w-5 h-5" />
            </button>
            <div className="w-px h-8 bg-gray-200" />
            <button onClick={() => setGlobalLightsOn(!globalLightsOn)}
              className={`flex items-center gap-1.5 px-3 py-2.5 rounded-xl transition-colors text-sm font-medium ${globalLightsOn ? 'bg-amber-50 text-amber-700 hover:bg-amber-100' : 'text-gray-700 hover:bg-gray-100'}`}
              title={globalLightsOn ? 'Turn Lights Off' : 'Turn Lights On'}>
              {globalLightsOn ? <Lightbulb className="w-5 h-5" /> : <LightbulbOff className="w-5 h-5" />}
            </button>
            <div className="w-px h-8 bg-gray-200" />
            <button onClick={handleToggleLock}
              className={`flex items-center gap-1.5 px-3 py-2.5 rounded-xl transition-colors text-sm font-medium ${isAllOpen ? 'bg-amber-50 text-amber-700 hover:bg-amber-100' : 'text-gray-700 hover:bg-gray-100'}`}
              title={isAllOpen ? 'Close All' : 'Open All'}>
              {isAllOpen ? <LockOpen className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
            </button>
            <div className="w-px h-8 bg-gray-200" />
            <button onClick={handleSave}
              className="flex items-center gap-2 px-4 py-2.5 bg-gray-800 text-white font-semibold rounded-xl hover:bg-gray-900 transition-colors shadow-md text-sm">
              <Save className="w-4 h-4" />
              Save Link
            </button>
            <div className="w-px h-8 bg-gray-200" />
            <button onClick={startGenerating}
              className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-[#075e54] to-[#128c7e] text-white font-semibold rounded-xl hover:opacity-90 transition-opacity shadow-md shadow-[#128c7e]/30 text-sm">
              <Camera className="w-5 h-5" />
              SEQ™ AI Render
            </button>
          </div>

          {showShareToast && (
            <div className="absolute top-6 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 bg-gray-900 text-white text-sm px-5 py-3 rounded-xl shadow-xl animate-bounce">
              <Share2 className="w-4 h-4 text-green-400" />
              Shareable link copied to clipboard!
            </div>
          )}

          {/* ── Floating RHS Price Panel ── */}
          <FloatingPricePanel pricing={pricing} />
        </div>
      </div>

      {renderModalState.isOpen && (
        <RenderModal
          type={renderModalState.type}
          dataUrl={renderModalState.dataUrl}
          initialImages={renderModalState.type === 'view' ? generatedImages : undefined}
          activeIndex={renderModalState.activeIndex}
          onSave={addGeneratedImages}
          onClose={() => setRenderModalState({ isOpen: false, type: 'generate' })}
        />
      )}
    </div>
  );
}
