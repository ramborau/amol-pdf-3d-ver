import React, { useState, useRef } from 'react';
import { useStore } from '../store';
import { Upload, FileText, Wand2, Loader2, Clock, Trash2, Check, Layers } from 'lucide-react';

// ── Types ──

interface ColumnSpec {
  shelves: number;
  drawers: number;
  hangingRod: boolean;
  loft: boolean;
  widthMM: number;
  items: string[]; // e.g. ["AD.SHELF", "DRAWER", "HANGING SPACE"]
}

interface WardrobeSpec {
  name: string;
  heightMM: number;
  totalWidthMM: number;
  depthMM: number;
  columns: ColumnSpec[];
  material: string;
  doorType: string;
  color: string;
  finish: string;
  features: string[];
}

interface Generation {
  id: string;
  fileName: string;
  timestamp: string;
  wardrobes: WardrobeSpec[];
  appliedIndex: number | null;
}

const SEQ_API_KEY = 'AIzaSyDrP2t2foyhIlInZiXWMP30oHmbJKZg2zY';

// ── SEQ AI call for structured wardrobe extraction ──

function repairJSON(text: string): any[] {
  // Try direct parse first
  try { return JSON.parse(text); } catch {}

  // Extract JSON array from markdown wrappers
  const jsonMatch = text.match(/\[[\s\S]*/);
  if (!jsonMatch) return [];
  let json = jsonMatch[0];

  // Repair truncated JSON by closing open brackets
  let braceCount = 0, bracketCount = 0;
  for (const ch of json) {
    if (ch === '{') braceCount++;
    if (ch === '}') braceCount--;
    if (ch === '[') bracketCount++;
    if (ch === ']') bracketCount--;
  }

  // Remove trailing comma before closing
  json = json.replace(/,\s*$/, '');

  // Close any open arrays in items
  while (braceCount > 0) { json += '}'; braceCount--; }
  while (bracketCount > 0) { json += ']'; bracketCount--; }

  // Try parsing fixed JSON
  try { return JSON.parse(json); } catch {}

  // Last resort: try to find complete objects
  const objects: any[] = [];
  const objPattern = /\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}/g;
  let match;
  while ((match = objPattern.exec(text)) !== null) {
    try {
      const obj = JSON.parse(match[0]);
      if (obj.name) objects.push(obj);
    } catch {}
  }
  return objects;
}

async function analyzeWithSEQ(base64PDF: string): Promise<WardrobeSpec[]> {
  const prompt = `You are a wardrobe specification analyzer. Analyze this PDF document which contains architectural wardrobe drawings/specifications.

For EACH DISTINCT wardrobe found in the document, extract the following as a JSON array. Multiple pages may describe the same wardrobe (e.g. external elevation, internal elevation, detail views). Group them by wardrobe name.

Return ONLY a JSON array (no markdown, no explanation):
[
  {
    "name": "Room name + WARDROBE (e.g. MOTHER'S ROOM WARDROBE)",
    "heightMM": height in millimeters (e.g. 2590),
    "totalWidthMM": total width in millimeters,
    "depthMM": depth in millimeters (e.g. 600),
    "columns": [
      {
        "widthMM": column width in mm,
        "shelves": number of shelves in this column,
        "drawers": number of drawers in this column,
        "hangingRod": true/false if hanging space/rod present,
        "loft": true/false if loft/filler at top,
        "items": ["exact items like AD.SHELF", "DRAWER", "HANGING SPACE", "SHOE DRAWER"]
      }
    ],
    "material": "detected material/finish name (e.g. SYNCHRON PLY TORTORA PELLE, TECHNOMATT)",
    "doorType": "sliding" or "hinged" or "none" (based on SHUTTER type, ALU PROFILE = sliding)",
    "color": "hex color code matching the material (#8b7355 for brown wood, #2a2a2a for dark matte, #ffffff for white, #1a1a1a for black)",
    "finish": "wood" or "matte" or "glossy" or "frosted_glass",
    "features": ["STRIP LIGHT", "DRESSER", "SHOE DRAWER", "RATTAN PANEL", "NICKEL PROFILE", "GLASS SHUTTER", etc.]
  }
]

Be precise with column counts — each vertical section visible in the internal elevation is a separate column. Count shelves, drawers, etc. PER COLUMN individually. Include ALL wardrobes found across all pages.`;

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent?key=${SEQ_API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [
            { text: prompt },
            {
              inline_data: {
                mime_type: 'application/pdf',
                data: base64PDF
              }
            }
          ]
        }],
        generationConfig: {
          temperature: 0.1,
          maxOutputTokens: 16384
        }
      })
    }
  );

  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '[]';

  // Parse with repair for truncated responses
  const result = repairJSON(text);
  if (result.length === 0) {
    console.error('No valid wardrobes found in SEQ AI response:', text);
  }
  return result;
}

// ── Component ──

export function GenerateStep() {
  const {
    setDimensions, setColumnConfig, setGlobalDoorType,
    setCabinetFinish, setCabinetWoodPattern, setCabinetColor,
    setDrawerFinish, setDrawerColor,
    setInteriorFinish, setInteriorColor,
    setDoorFinish, setDoorColor,
    sections
  } = useStore();

  const [generations, setGenerations] = useState<Generation[]>(() => {
    try {
      const saved = localStorage.getItem('wardrobe-generations-v3');
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStatus, setProcessingStatus] = useState('');
  const [currentGen, setCurrentGen] = useState<Generation | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const saveGenerations = (gens: Generation[]) => {
    setGenerations(gens);
    localStorage.setItem('wardrobe-generations-v3', JSON.stringify(gens));
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    setProcessingStatus('Reading PDF...');
    setCurrentGen(null);

    try {
      // Convert to base64
      const arrayBuffer = await file.arrayBuffer();
      const uint8Array = new Uint8Array(arrayBuffer);
      let binary = '';
      for (let i = 0; i < uint8Array.length; i++) {
        binary += String.fromCharCode(uint8Array[i]);
      }
      const base64PDF = btoa(binary);

      setProcessingStatus('Analyzing with SEQ AI...');

      const wardrobes = await analyzeWithSEQ(base64PDF);

      if (wardrobes.length === 0) {
        setProcessingStatus('No wardrobes detected. Try a different PDF.');
        setIsProcessing(false);
        return;
      }

      const gen: Generation = {
        id: `gen-${Date.now()}`,
        fileName: file.name,
        timestamp: new Date().toLocaleString(),
        wardrobes,
        appliedIndex: null
      };

      setCurrentGen(gen);
      const updated = [gen, ...generations].slice(0, 10);
      saveGenerations(updated);
      setProcessingStatus('');
      setIsProcessing(false);
    } catch (err: any) {
      console.error('PDF analysis error:', err);
      setProcessingStatus(`Error: ${err.message}`);
      setIsProcessing(false);
    }
  };

  const applyWardrobe = (gen: Generation, wardrobeIndex: number) => {
    const spec = gen.wardrobes[wardrobeIndex];

    // Convert mm to ft (1ft = 304.8mm)
    const hFt = Math.round(spec.heightMM / 304.8);
    const clampedH = Math.max(6, Math.min(12, hFt));

    // Width → nearest 3/6/9 ft
    const wFt = spec.totalWidthMM / 304.8;
    const closestW = wFt <= 4 ? 3 : wFt <= 7 ? 6 : 9;

    setDimensions(closestW, clampedH, 2);

    // Apply material/color/finish
    const finish = spec.finish || 'matte';
    setCabinetFinish(finish as any);
    setDrawerFinish(finish as any);
    setInteriorFinish(finish === 'frosted_glass' ? 'matte' : finish as any);

    if (finish === 'wood') {
      // Map material name to wood pattern
      const matLower = (spec.material || '').toLowerCase();
      let pattern: any = 'walnut';
      if (matLower.includes('oak')) pattern = 'oak';
      else if (matLower.includes('teak')) pattern = 'teak';
      else if (matLower.includes('mahogany')) pattern = 'mahogany';
      else if (matLower.includes('sheesham')) pattern = 'sheesham';
      setCabinetWoodPattern(pattern);
    } else {
      if (spec.color) {
        setCabinetColor(spec.color);
        setDrawerColor(spec.color);
      }
    }

    setInteriorColor(spec.color === '#1a1a1a' || spec.color === '#2a2a2a' ? '#2a2a2a' : '#f5f0eb');

    // Apply door type + finish
    if (spec.doorType && spec.doorType !== 'none') {
      setGlobalDoorType(spec.doorType as any);
      if (spec.doorType === 'sliding' && spec.features?.some(f => /glass/i.test(f))) {
        setDoorFinish('frosted_glass');
        setDoorColor('#E3E7EA');
      } else {
        setDoorFinish(finish as any);
        if (spec.color) setDoorColor(spec.color);
      }
    } else {
      setGlobalDoorType('none');
    }

    // Apply per-column config (wait a tick for sections to update)
    setTimeout(() => {
      const currentSections = useStore.getState().sections;
      const numCols = closestW / 3;
      for (let i = 0; i < numCols; i++) {
        const sectionId = currentSections[i]?.id;
        const colSpec = spec.columns[i] || spec.columns[Math.min(i, spec.columns.length - 1)];
        if (sectionId && colSpec) {
          setColumnConfig(sectionId, {
            shelves: Math.min(6, colSpec.shelves || 0),
            drawers: Math.min(6, colSpec.drawers || 0),
            hangingRod: colSpec.hangingRod || false,
            loft: colSpec.loft || false
          });
        }
      }
    }, 100);

    // Update generation as applied
    const updated = generations.map(g =>
      g.id === gen.id ? { ...g, appliedIndex: wardrobeIndex } : g
    );
    saveGenerations(updated);
    if (currentGen?.id === gen.id) {
      setCurrentGen({ ...gen, appliedIndex: wardrobeIndex });
    }
  };

  const deleteGeneration = (id: string) => {
    const updated = generations.filter(g => g.id !== id);
    saveGenerations(updated);
    if (currentGen?.id === id) setCurrentGen(null);
  };

  return (
    <div className="flex flex-col gap-6 h-full">
      {/* Upload Section */}
      <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-[#075e54] to-[#128c7e]" />

        <div className="flex items-center gap-2 mb-3">
          <Upload className="w-5 h-5 text-[#075e54]" />
          <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider">Generate from PDF</h3>
        </div>

        <p className="text-xs text-gray-500 mb-4 leading-relaxed">
          Upload a wardrobe spec PDF. <strong>SEQ AI</strong> will analyze drawings, extract exact dimensions, column layouts, materials, and internal compartments.
        </p>

        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf"
          onChange={handleFileUpload}
          className="hidden"
        />

        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={isProcessing}
          className="w-full flex items-center justify-center gap-3 py-4 border-2 border-dashed border-gray-300 rounded-xl hover:border-[#075e54] hover:bg-[#075e54]/5 transition-all cursor-pointer group disabled:opacity-50 disabled:cursor-wait"
        >
          {isProcessing ? (
            <>
              <Loader2 className="w-5 h-5 text-[#075e54] animate-spin" />
              <div className="text-center">
                <span className="text-sm font-semibold text-[#075e54] block">{processingStatus}</span>
                <span className="text-[10px] text-gray-400">This may take a few seconds</span>
              </div>
            </>
          ) : (
            <>
              <FileText className="w-6 h-6 text-gray-400 group-hover:text-[#075e54] transition-colors" />
              <span className="text-sm font-semibold text-gray-500 group-hover:text-[#075e54] transition-colors">
                Click to upload PDF
              </span>
            </>
          )}
        </button>

        {processingStatus && !isProcessing && processingStatus.startsWith('Error') && (
          <p className="text-xs text-red-500 mt-2 font-medium">{processingStatus}</p>
        )}
      </div>

      {/* Current Parse Results - Wardrobe Cards */}
      {currentGen && currentGen.wardrobes.length > 0 && (
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-amber-400 to-amber-600" />
          <div className="flex items-center gap-2 mb-4">
            <Wand2 className="w-4 h-4 text-amber-600" />
            <span className="text-xs font-bold text-gray-800 uppercase tracking-wider">
              {currentGen.wardrobes.length} Wardrobe{currentGen.wardrobes.length > 1 ? 's' : ''} Detected
            </span>
          </div>

          <div className="space-y-3">
            {currentGen.wardrobes.map((w, idx) => (
              <div key={idx} className={`p-4 rounded-xl border-2 transition-all ${
                currentGen.appliedIndex === idx
                  ? 'border-[#075e54] bg-[#075e54]/5'
                  : 'border-gray-100 hover:border-gray-200'
              }`}>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-bold text-gray-900">{w.name}</h4>
                    <p className="text-[10px] text-gray-500 mt-0.5">
                      {w.totalWidthMM}×{w.heightMM}×{w.depthMM} mm
                      &nbsp;•&nbsp;{w.columns.length} column{w.columns.length > 1 ? 's' : ''}
                    </p>
                    {w.material && (
                      <p className="text-[10px] text-amber-700 font-medium mt-0.5">{w.material}</p>
                    )}
                  </div>
                  {currentGen.appliedIndex === idx ? (
                    <span className="flex items-center gap-1 text-[10px] text-[#075e54] font-bold px-2 py-1 bg-[#075e54]/10 rounded-lg flex-shrink-0">
                      <Check className="w-3 h-3" /> Applied
                    </span>
                  ) : (
                    <button
                      onClick={() => applyWardrobe(currentGen, idx)}
                      className="flex items-center gap-1 px-3 py-1.5 bg-gradient-to-r from-[#075e54] to-[#128c7e] text-white text-xs font-bold rounded-lg hover:opacity-90 transition-opacity flex-shrink-0 shadow-lg shadow-[#075e54]/20"
                    >
                      <Wand2 className="w-3 h-3" /> Apply
                    </button>
                  )}
                </div>

                {/* Column breakdown */}
                <div className="flex gap-1.5 mb-2 overflow-x-auto">
                  {w.columns.map((col, ci) => (
                    <div key={ci} className="flex-1 min-w-[70px] bg-gray-50 rounded-lg p-2 border border-gray-100">
                      <div className="text-[9px] text-gray-400 font-bold uppercase mb-1">Col {ci + 1}</div>
                      <div className="text-[9px] text-gray-500 mb-1">{col.widthMM}mm</div>
                      <div className="text-[10px] text-gray-700 font-medium space-y-0.5">
                        {col.shelves > 0 && <div>📋 {col.shelves} shelf</div>}
                        {col.drawers > 0 && <div>🗄️ {col.drawers} drawer</div>}
                        {col.hangingRod && <div>👔 Rod</div>}
                        {col.loft && <div>📦 Loft</div>}
                      </div>
                      {col.items && col.items.length > 0 && (
                        <div className="mt-1 pt-1 border-t border-gray-100">
                          {col.items.slice(0, 3).map((item, ii) => (
                            <div key={ii} className="text-[8px] text-gray-400 truncate">{item}</div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Features & Material */}
                <div className="flex flex-wrap gap-1">
                  <span className="text-[10px] bg-amber-50 text-amber-700 px-1.5 py-0.5 rounded-md font-medium capitalize">{w.finish || 'matte'}</span>
                  {w.doorType !== 'none' && (
                    <span className="text-[10px] bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded-md font-medium capitalize">{w.doorType} doors</span>
                  )}
                  {w.features?.slice(0, 4).map((f, fi) => (
                    <span key={fi} className="text-[10px] bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded-md">{f}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Generations */}
      <div className="flex-1 bg-white p-5 rounded-2xl border border-gray-100 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-[#128c7e] to-[#075e54]" />

        <div className="flex items-center gap-2 mb-4">
          <Clock className="w-4 h-4 text-[#128c7e]" />
          <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider">Recent Uploads</h3>
        </div>

        {generations.length === 0 ? (
          <div className="text-center py-8">
            <FileText className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <p className="text-xs text-gray-400 font-medium">No uploads yet</p>
            <p className="text-xs text-gray-400">Upload a PDF to get started</p>
          </div>
        ) : (
          <div className="space-y-2 max-h-[250px] overflow-y-auto">
            {generations.map(gen => (
              <div
                key={gen.id}
                className="p-3 rounded-xl border border-gray-100 hover:border-gray-200 transition-all group cursor-pointer"
                onClick={() => setCurrentGen(gen)}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <FileText className="w-3.5 h-3.5 text-[#128c7e] flex-shrink-0" />
                      <span className="text-xs font-bold text-gray-800 truncate">{gen.fileName}</span>
                    </div>
                    <p className="text-[10px] text-gray-400 mt-0.5 ml-5">{gen.timestamp}</p>
                    <div className="flex flex-wrap gap-1 mt-1 ml-5">
                      <span className="text-[10px] bg-[#075e54]/10 text-[#075e54] px-1.5 py-0.5 rounded-md font-bold">
                        {gen.wardrobes.length} wardrobe{gen.wardrobes.length > 1 ? 's' : ''}
                      </span>
                      {gen.wardrobes.slice(0, 2).map((w, i) => (
                        <span key={i} className="text-[10px] bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded-md truncate max-w-[120px]">{w.name}</span>
                      ))}
                    </div>
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); deleteGeneration(gen.id); }}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors opacity-0 group-hover:opacity-100"
                    title="Remove"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
