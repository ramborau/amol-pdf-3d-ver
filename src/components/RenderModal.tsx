import React, { useState } from 'react';
import { X, Loader2 } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';

interface RenderModalProps {
  dataUrl: string;
  onClose: () => void;
}

export function RenderModal({ dataUrl, onClose }: RenderModalProps) {
  const [rendering, setRendering] = useState(false);
  const [renderedImages, setRenderedImages] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleRender = async () => {
    setRendering(true);
    setError(null);
    setRenderedImages([]);
    try {
      // Use the specific API key provided by user
      const ai = new GoogleGenAI({ apiKey: 'AIzaSyDrP2t2foyhIlInZiXWMP30oHmbJKZg2zY' });
      
      const prompts = [
        'A photorealistic high-quality render of this cupboard design in a modern well-lit premium room. Exterior view, showing the beautiful finish and handles.',
        'A photorealistic high-quality render of this cupboard design in a cozy bedroom setting. Exterior view, cinematic lighting.',
        'A photorealistic high-quality render of this cupboard design with doors and drawers open, showing the interior shelves and compartments. Bright interior lighting.',
        'A photorealistic high-quality render of this cupboard design, close up on the wood grain and handles. Premium texture realism.'
      ];

      const promises = prompts.map(prompt => 
        ai.models.generateContent({
          model: 'gemini-2.5-flash-image',
          contents: {
            parts: [
              { inlineData: { data: dataUrl.split(',')[1], mimeType: 'image/jpeg' } },
              { text: prompt }
            ]
          },
          config: {
            imageConfig: {
              aspectRatio: "16:9"
            }
          }
        }).then(response => {
          const imagePart = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
          if (imagePart) {
            return `data:${imagePart.inlineData.mimeType};base64,${imagePart.inlineData.data}`;
          }
          return null;
        }).catch(err => {
          console.error("Error generating image:", err);
          setError(err.message || String(err));
          return null;
        })
      );

      const results = await Promise.all(promises);
      const validImages = results.filter(Boolean) as string[];
      
      if (validImages.length > 0) {
        setRenderedImages(validImages);
      } else {
        // If all failed, show the last error
        setError(error || 'Failed to generate images. Please try again.');
      }
    } catch (e: any) {
      console.error(e);
      setError(e.message || 'An error occurred during rendering.');
    } finally {
      setRendering(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-8">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-6xl overflow-hidden flex flex-col max-h-full">
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">High-Quality Render Gallery</h2>
          <button onClick={onClose} className="p-2 text-gray-400 hover:bg-gray-100 rounded-full transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>
        
        <div className="flex-1 p-6 bg-gray-50 flex flex-col items-center justify-center min-h-[400px] overflow-y-auto">
          {renderedImages.length > 0 ? (
            <div className="grid grid-cols-2 gap-4 w-full h-full">
              {renderedImages.map((img, i) => (
                <img key={i} src={img} alt={`Render ${i + 1}`} className="w-full h-full object-cover rounded-xl shadow-md" />
              ))}
            </div>
          ) : (
            <div className="relative w-full max-w-2xl aspect-video bg-gray-200 rounded-xl overflow-hidden shadow-inner">
              <img src={dataUrl} alt="Preview" className="w-full h-full object-contain blur-sm opacity-50" />
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                {rendering ? (
                  <>
                    <Loader2 className="w-12 h-12 text-orange-500 animate-spin mb-4" />
                    <p className="text-gray-900 font-medium">Rendering 4 images with Gemini 2.5 Flash Image...</p>
                    <p className="text-gray-500 text-sm mt-2">This may take a minute as it generates multiple views.</p>
                  </>
                ) : (
                  <>
                    <button onClick={handleRender} className="px-8 py-4 bg-orange-500 text-white font-bold rounded-2xl hover:bg-orange-600 transition-colors shadow-xl shadow-orange-500/30 text-lg">
                      Generate Photorealistic Renders
                    </button>
                    {error && <p className="text-red-500 text-sm mt-4">{error}</p>}
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
