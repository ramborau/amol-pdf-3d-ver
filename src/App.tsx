/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows, Bounds } from '@react-three/drei';
import { useStore } from './store';
import { Cupboard3D } from './components/Cupboard3D';
import { StructureStep } from './components/StructureStep';
import { StyleStep } from './components/StyleStep';
import { RenderModal } from './components/RenderModal';
import { DimensionsOverlay } from './components/DimensionsOverlay';
import { Maximize, LockOpen, Lock, Camera, Box, Shuffle, RotateCcw } from 'lucide-react';

export default function App() {
  const { step, setStep, setAllOpen, randomize, reset } = useStore();
  const [showRender, setShowRender] = useState(false);
  const [canvasDataUrl, setCanvasDataUrl] = useState('');
  const boundsRef = useRef<any>(null);

  const handleCenter = () => {
    if (boundsRef.current) {
      boundsRef.current.refresh().clip().fit();
    }
  };

  const handleRenderClick = () => {
    const canvas = document.querySelector('canvas');
    if (canvas) {
      setCanvasDataUrl(canvas.toDataURL('image/jpeg', 0.9));
      setShowRender(true);
    }
  };

  return (
    <div className="flex h-screen bg-gray-50 font-sans overflow-hidden">
      {/* Left Configuration Panel */}
      <div className="w-[40%] bg-white border-r border-gray-200 flex flex-col shadow-[10px_0_40px_rgba(0,0,0,0.05)] z-10 relative shrink-0">
        <div className="p-6 border-b border-gray-100 flex items-center gap-3 shrink-0">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-200">
            <Box className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">Cupboard Studio</h1>
            <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">Custom 3D Design</p>
          </div>
        </div>
        <div className="flex border-b border-gray-100 shrink-0">
          <button onClick={() => setStep(1)} className={`flex-1 py-4 text-xs font-semibold uppercase tracking-wider ${step === 1 ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50/50' : 'text-gray-500 hover:bg-gray-50'}`}>
            1. Structure
          </button>
          <button onClick={() => setStep(2)} className={`flex-1 py-4 text-xs font-semibold uppercase tracking-wider ${step === 2 ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50/50' : 'text-gray-500 hover:bg-gray-50'}`}>
            2. Styling
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-6">
          {step === 1 ? <StructureStep /> : <StyleStep />}
        </div>
        <div className="p-4 border-t border-gray-100 shrink-0 bg-gray-50 flex gap-2">
          <button onClick={randomize} className="flex-1 flex items-center justify-center gap-2 py-3 bg-white border border-gray-200 text-gray-700 font-semibold rounded-xl hover:bg-gray-100 transition-colors shadow-sm">
            <Shuffle className="w-4 h-4" />
            Randomize
          </button>
          <button onClick={reset} className="flex items-center justify-center gap-2 px-4 py-3 bg-white border border-gray-200 text-gray-700 font-semibold rounded-xl hover:bg-gray-100 transition-colors shadow-sm" title="Reset to Default">
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 3D Viewport */}
      <div className="flex-1 relative bg-gradient-to-br from-gray-100 to-gray-200">
        <DimensionsOverlay />
        <Canvas gl={{ preserveDrawingBuffer: true }} shadows camera={{ position: [200, 150, 300], fov: 45 }}>
          <color attach="background" args={['#f3f4f6']} />
          <ambientLight intensity={0.6} />
          <directionalLight castShadow position={[100, 200, 100]} intensity={1.5} shadow-mapSize={[1024, 1024]} />
          
          <Suspense fallback={null}>
            <Bounds fit clip observe margin={1.2} ref={boundsRef}>
              <Cupboard3D />
            </Bounds>
            <Environment preset="city" />
            <ContactShadows position={[0, 0, 0]} opacity={0.4} scale={400} blur={2} far={100} />
          </Suspense>
          
          <OrbitControls makeDefault minPolarAngle={0} maxPolarAngle={Math.PI / 2} minDistance={100} maxDistance={800} />
        </Canvas>
        
        {/* Floating Action Buttons */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-3 bg-white/90 backdrop-blur-md p-2 rounded-2xl shadow-lg border border-gray-200 z-20">
          <button onClick={handleCenter} className="p-3 text-gray-700 hover:bg-gray-100 rounded-xl transition-colors" title="Center Design">
            <Maximize className="w-5 h-5" />
          </button>
          <div className="w-px h-8 bg-gray-200" />
          <button onClick={() => setAllOpen(true)} className="p-3 text-gray-700 hover:bg-gray-100 rounded-xl transition-colors" title="Open All">
            <LockOpen className="w-5 h-5" />
          </button>
          <button onClick={() => setAllOpen(false)} className="p-3 text-gray-700 hover:bg-gray-100 rounded-xl transition-colors" title="Close All">
            <Lock className="w-5 h-5" />
          </button>
          <div className="w-px h-8 bg-gray-200" />
          <button onClick={handleRenderClick} className="flex items-center gap-2 px-6 py-3 bg-orange-500 text-white font-semibold rounded-xl hover:bg-orange-600 transition-colors shadow-md shadow-orange-500/30">
            <Camera className="w-5 h-5" />
            Render
          </button>
        </div>
      </div>

      {showRender && <RenderModal dataUrl={canvasDataUrl} onClose={() => setShowRender(false)} />}
    </div>
  );
}
