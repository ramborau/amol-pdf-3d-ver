import React, { useState, useRef, useEffect } from 'react';
import { X, Loader2, ChevronLeft, ChevronRight, Download, ZoomIn, ZoomOut, Maximize } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';
import { useStore } from '../store';

interface RenderModalProps {
  type: 'generate' | 'view';
  dataUrl?: string; // image to trace/generate from
  initialImages?: string[]; // passed if type === 'view'
  activeIndex?: number; // optional starting index
  onSave?: (images: string[]) => void;
  onClose: () => void;
}

export function RenderModal({ type, dataUrl, initialImages = [], activeIndex = 0, onSave, onClose }: RenderModalProps) {
  const { width, height, depth, cabinetColor, cabinetFinish, doorColor, doorFinish, drawerColor, drawerFinish, handleColor, handleStyle, interiorFinish, interiorColor, sections, numSections } = useStore();
  const [rendering, setRendering] = useState(type === 'generate');
  const [renderedImages, setRenderedImages] = useState<string[]>(initialImages);
  const [currentSlide, setCurrentSlide] = useState(activeIndex);
  const [error, setError] = useState<string | null>(null);

  // Zoom / Pan state
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const modalRef = useRef<HTMLDivElement>(null);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement && modalRef.current) {
      modalRef.current.requestFullscreen().catch(err => {
        console.error(`Error attempting to enable fullscreen: ${err.message}`);
      });
    } else if (document.fullscreenElement) {
      document.exitFullscreen();
    }
  };

  // Auto-start generation if in generate mode
  useEffect(() => {
    if (type === 'generate' && dataUrl && renderedImages.length === 0 && !error) {
      handleRender();
    }
  }, []);

  const handleRender = async () => {
    if (!dataUrl) return;
    setRendering(true);
    setError(null);
    setCurrentSlide(0);
    try {
      // Securely read API key from environment variable
      const apiKey = import.meta.env.VITE_BOTPE_API_KEY;
      if (!apiKey) {
        throw new Error("VITE_BOTPE_API_KEY is not set in your environment variables. Please add it to your .env file or Vercel dashboard.");
      }

      const ai = new GoogleGenAI({ apiKey });

      // Build dimensions strings
      const widthMM = Math.round(width * 304.8);
      const heightMM = Math.round(height * 304.8);
      const depthMM = Math.round(depth * 304.8);
      const dimStr = `${width}ft × ${height}ft × ${depth}ft (${widthMM}mm × ${heightMM}mm × ${depthMM}mm)`;

      // Build interior layout description
      const layoutParts = sections.map((s, i) => {
        const items = s.compartments.map(c => c.type.replace(/_/g, ' ')).join(', ');
        return `Column ${i + 1}: ${items || 'empty'}`;
      });
      const layoutDesc = layoutParts.join('. ');

      const designContext = `This is an exact 3D model snapshot of a wardrobe cupboard. Exact dimensions: ${dimStr}, ${numSections} columns. You must perform a strict high-fidelity rendering of this specific design. Do NOT alter the exterior colors, geometry, or materials under any circumstances. Your objective is to realistically render the existing shape and decorate the internal compartments (drawers, shelves, hanging bars) with hyper-realistic items if visible. The exterior shell must remain exactly as shown. The cabinet exterior is ${cabinetFinish} ${cabinetColor}. The doors are ${doorFinish} ${doorColor}. The drawers are ${drawerFinish} ${drawerColor}. The handles are ${handleStyle} ${handleColor}. The interior is ${interiorFinish} ${interiorColor}. Interior layout: ${layoutDesc}. Never change these base colors or structures. Only add realistic lighting, shadowing, fabrics, and interior artifacts.`;

      // Generate 4 specific variations
      const prompts = [
        `${designContext} A photorealistic, wide-angle architectural shot of a modern, airy bedroom. The focal point is a large, sleek wardrobe cupboard featuring a seamless "Design and Canvas" aesthetic. Soft morning sunlight filters through sheer white curtains, casting gentle shadows. A neatly styled bed is partially visible in the foreground. 8k resolution, cinematic lighting, highly detailed interior design.`,
        `${designContext} A cozy, contemporary bedroom interior at dusk. A built-in floor-to-ceiling cupboard matching the "Design and Canvas" style, featuring textured fabric-like panels and minimalist handles. Warm ambient light from a bedside lamp illuminates the texture of the cupboard doors. Luxurious, relaxing atmosphere, photorealistic, Unreal Engine 5 render style.`,
        `${designContext} An angled medium shot in a stylish master bedroom focusing on a premium canvas-finished cupboard. The cupboard has a subtle two-tone design with natural wood and off-white canvas textures. Minimalist decor, a modern rug on the floor, sharp focus, 85mm lens, photorealistic interior photography.`,
        `${designContext} A highly detailed interior view of an open modern wardrobe cupboard. The internal shelving is beautifully contrasting with the exterior doors. Neatly organized shelves, a few hanging garments in neutral tones, and integrated warm LED strip lighting illuminating the wardrobe's interior. Photorealistic, 8k.`
      ];

      const promises = prompts.map(prompt =>
        ai.models.generateContent({
          model: 'gemini-3.1-flash-image-preview',
          contents: {
            parts: [
              { inlineData: { data: dataUrl.split(',')[1], mimeType: 'image/jpeg' } },
              { text: `${prompt}\n\nIMPORTANT: You MUST generate and return an image. Do not describe the image in text.` }
            ]
          },
          config: {
            responseModalities: ['TEXT', 'IMAGE'],
            imageConfig: {
              aspectRatio: '16:9',
              imageSize: '2K',
            },
          }
        }).then(response => {
          const parts = response.candidates?.[0]?.content?.parts;
          if (!parts) return null;
          // Find the first image part in the response
          for (const part of parts) {
            if (part.inlineData) {
              return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
            }
          }
          // No image found — log but don't throw so other requests can succeed
          const textPart = parts.find(p => p.text);
          console.warn("Model returned text instead of image:", textPart?.text?.substring(0, 100));
          return null;
        }).catch(err => {
          console.error("Error generating image:", err);
          return null; // Don't throw — let other parallel requests succeed
        })
      );

      const results = await Promise.all(promises);
      const validImages = results.filter(Boolean) as string[];

      if (validImages.length > 0) {
        setRenderedImages(validImages);
        if (onSave) onSave(validImages);
      } else {
        setError('Failed to generate images. The model returned an empty response.');
      }
    } catch (e: any) {
      console.error(e);
      setError(`API Error: ${e.message || 'An error occurred during rendering.'}`);
    } finally {
      setRendering(false);
    }
  };

  const handleDownload = () => {
    if (renderedImages[currentSlide]) {
      const a = document.createElement('a');
      a.href = renderedImages[currentSlide];
      a.download = `cupboard-render-${currentSlide + 1}.jpg`;
      a.click();
    }
  };

  const prevSlide = () => {
    setCurrentSlide(i => Math.max(0, i - 1));
    resetZoom();
  };
  const nextSlide = () => {
    setCurrentSlide(i => Math.min(renderedImages.length - 1, i + 1));
    resetZoom();
  };

  const resetZoom = () => {
    setScale(1);
    setPosition({ x: 0, y: 0 });
  };

  // Drag handles for zoom
  const handleMouseDown = (e: React.MouseEvent) => {
    if (scale > 1) {
      setIsDragging(true);
      dragStart.current = { x: e.clientX - position.x, y: e.clientY - position.y };
    }
  };
  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging && scale > 1) {
      setPosition({ x: e.clientX - dragStart.current.x, y: e.clientY - dragStart.current.y });
    }
  };
  const handleMouseUp = () => setIsDragging(false);

  return (
    <div ref={modalRef} className="fixed inset-0 bg-black/90 backdrop-blur-md z-[100] flex items-center justify-center p-4">
      <div className="bg-[#0f172a] rounded-[2rem] shadow-2xl w-full h-[95vh] max-w-7xl overflow-hidden flex flex-col border border-[#1e293b] fullscreen:h-screen fullscreen:w-screen fullscreen:max-w-none fullscreen:rounded-none fullscreen:border-none">
        {/* Header */}
        <div className="p-5 border-b border-white/10 flex items-center justify-between shrink-0 bg-gradient-to-r from-[#075e54]/20 to-[#128c7e]/20">
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">SEQ™ AI Gallery</h2>
            {renderedImages.length > 0 && (
              <p className="text-xs text-[#128c7e] font-semibold uppercase tracking-wider mt-1">Image {currentSlide + 1} of {renderedImages.length}</p>
            )}
          </div>
          <button onClick={onClose} className="p-3 text-white/50 hover:bg-white/10 hover:text-white rounded-xl transition-all">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Main content */}
        <div className="flex-1 flex flex-col items-center justify-center overflow-hidden relative bg-black/50">

          {rendering ? (
            <div className="flex flex-col items-center justify-center p-12 text-center animate-in fade-in duration-500 w-full h-full relative overflow-hidden">
              {/* Dynamic background while loading */}
              {dataUrl && (
                <div className="absolute inset-0 opacity-20 blur-xl scale-110 pointer-events-none transition-opacity duration-1000 animate-pulse">
                  <img src={dataUrl} alt="Base model" className="w-full h-full object-cover" />
                </div>
              )}

              <div className="relative mb-8 z-10 w-64 h-64 flex items-center justify-center">
                <div className="absolute inset-0 bg-[#075e54] blur-3xl opacity-30 rounded-full animate-pulse" />
                {dataUrl && (
                  <div className="absolute inset-4 rounded-3xl overflow-hidden shadow-2xl border-4 border-[#128c7e]/30 scale-x-[-1]">
                    <img src={dataUrl} alt="Scanning" className="w-full h-full object-cover opacity-80" />
                    {/* Scanner laser effect */}
                    <div className="absolute left-0 right-0 h-1 bg-[#128c7e] shadow-[0_0_15px_#128c7e] animate-[scan_2s_ease-in-out_infinite]" style={{
                      top: '0%',
                      animation: 'scan 2.5s ease-in-out infinite alternate'
                    }} />
                  </div>
                )}
                <div className="absolute -bottom-4 bg-[#0f172a] p-3 rounded-2xl shadow-xl border border-white/10">
                  <Loader2 className="w-8 h-8 text-[#128c7e] animate-spin" />
                </div>
              </div>

              <h3 className="text-3xl font-extrabold text-white mb-3 tracking-tight drop-shadow-lg relative z-10">
                Generating SEQ™ AI Renders
              </h3>
              <p className="text-gray-300 font-medium max-w-md relative z-10 text-lg">
                Please wait while our engine renders 4 photorealistic rooms...
              </p>

              <style>{`
                @keyframes scan {
                  0% { top: 0%; opacity: 0; }
                  10% { opacity: 1; }
                  90% { opacity: 1; }
                  100% { top: 100%; opacity: 0; }
                }
              `}</style>
            </div>
          ) : error ? (
            <div className="text-center p-8 max-w-md">
              <div className="w-16 h-16 bg-red-500/10 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <X className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Generation Failed</h3>
              <p className="text-red-400">{error}</p>
              <button onClick={handleRender} className="mt-6 px-6 py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl transition-colors font-medium">Try Again</button>
            </div>
          ) : renderedImages.length > 0 ? (
            <div className="w-full h-full flex flex-col p-4 gap-4">

              {/* Zoom & Action Toolbar */}
              <div className="flex items-center justify-between shrink-0 px-2">
                <div className="flex items-center gap-2 bg-white/5 p-1 rounded-xl border border-white/10 backdrop-blur-md">
                  <button onClick={() => setScale(s => Math.max(1, s - 0.5))} className="p-2 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-all" title="Zoom Out">
                    <ZoomOut className="w-5 h-5" />
                  </button>
                  <span className="text-white/50 text-xs font-mono w-12 text-center">{Math.round(scale * 100)}%</span>
                  <button onClick={() => setScale(s => Math.min(3, s + 0.5))} className="p-2 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-all" title="Zoom In">
                    <ZoomIn className="w-5 h-5" />
                  </button>
                  <div className="w-px h-6 bg-white/10 mx-1" />
                  <button onClick={toggleFullscreen} className="p-2 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-all" title="Toggle Fullscreen">
                    <Maximize className="w-5 h-5" />
                  </button>
                </div>

                <div className="flex gap-2">
                  <button onClick={handleDownload}
                    className="flex items-center gap-2 px-5 py-2.5 bg-[#075e54] text-white font-semibold rounded-xl hover:bg-[#128c7e] transition-all shadow-lg shadow-[#128c7e]/20 text-sm">
                    <Download className="w-4 h-4" />
                    Save Full HD
                  </button>
                </div>
              </div>

              {/* Main Image Viewport */}
              <div className="relative flex-1 bg-black/20 rounded-2xl border border-white/5 overflow-hidden flex items-center justify-center outline-none select-none"
                onMouseDown={handleMouseDown} onMouseMove={handleMouseMove} onMouseUp={handleMouseUp} onMouseLeave={handleMouseUp}>

                <img
                  src={renderedImages[currentSlide]}
                  alt={`Render ${currentSlide + 1}`}
                  className="max-w-full max-h-full w-full h-full object-contain transition-transform duration-200"
                  style={{
                    transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
                    cursor: scale > 1 ? (isDragging ? 'grabbing' : 'grab') : 'default'
                  }}
                  draggable={false}
                />

                {/* Nav Arrows */}
                <div className="absolute inset-y-0 left-4 flex items-center z-10">
                  <button onClick={prevSlide} disabled={currentSlide === 0}
                    className={`p-4 rounded-full backdrop-blur-md transition-all ${currentSlide === 0 ? 'opacity-0' : 'bg-black/50 hover:bg-[#075e54]/80 text-white shadow-xl'}`}>
                    <ChevronLeft className="w-6 h-6" />
                  </button>
                </div>
                <div className="absolute inset-y-0 right-4 flex items-center z-10">
                  <button onClick={nextSlide} disabled={currentSlide === renderedImages.length - 1}
                    className={`p-4 rounded-full backdrop-blur-md transition-all ${currentSlide === renderedImages.length - 1 ? 'opacity-0' : 'bg-black/50 hover:bg-[#075e54]/80 text-white shadow-xl'}`}>
                    <ChevronRight className="w-6 h-6" />
                  </button>
                </div>
              </div>

              {/* Thumbnail Strip */}
              <div className="flex justify-center shrink-0 h-24 mt-2">
                <div className="flex gap-3 px-4 py-2 bg-white/5 rounded-2xl border border-white/10 overflow-x-auto max-w-full no-scrollbar">
                  {renderedImages.map((img, i) => (
                    <button key={i} onClick={() => { setCurrentSlide(i); resetZoom(); }}
                      className={`relative h-full aspect-video rounded-xl overflow-hidden border-2 transition-all shrink-0 ${i === currentSlide ? 'border-[#128c7e] scale-105 shadow-[0_0_20px_rgba(18,140,126,0.3)]' : 'border-transparent opacity-40 hover:opacity-100'}`}>
                      <img src={img} alt={`Thumb ${i + 1}`} className="w-full h-full object-cover" />
                      <div className={`absolute inset-0 bg-[#075e54]/20 transition-opacity ${i === currentSlide ? 'opacity-0' : 'opacity-100 mix-blend-overlay'}`} />
                    </button>
                  ))}
                </div>
              </div>

            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
