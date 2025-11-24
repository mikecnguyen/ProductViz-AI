import React, { useState, useCallback, useRef } from 'react';
import { Upload, Sparkles, Image as ImageIcon, X, AlertTriangle, Wand2, Layout, Palette } from 'lucide-react';
import { ImageData, MarketingMedium, GeneratedResult } from './types';
import { MediumSelector } from './components/MediumSelector';
import { ResultCard } from './components/ResultCard';
import { generateImage } from './services/geminiService';

const App: React.FC = () => {
  const [mode, setMode] = useState<'marketing' | 'edit'>('marketing');
  
  const [sourceImage, setSourceImage] = useState<ImageData | null>(null);
  
  // Marketing Mode State
  const [stylingPrompt, setStylingPrompt] = useState('');
  const [customMediumPrompt, setCustomMediumPrompt] = useState('');
  const [selectedMediums, setSelectedMediums] = useState<MarketingMedium[]>([MarketingMedium.MUG]);
  
  // Edit Mode State
  const [editPrompt, setEditPrompt] = useState('');

  const [results, setResults] = useState<GeneratedResult[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert("File size too large. Please upload an image under 5MB.");
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        const base64Data = base64String.split(',')[1];
        setSourceImage({
          base64: base64Data,
          mimeType: file.type,
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const toggleMedium = (medium: MarketingMedium) => {
    setSelectedMediums(prev => 
      prev.includes(medium) 
        ? prev.filter(m => m !== medium)
        : [...prev, medium]
    );
  };

  const handleGenerate = async () => {
    if (!sourceImage) return;

    setIsGenerating(true);

    let itemsToProcess: { id: string, medium: string, prompt: string }[] = [];

    if (mode === 'marketing') {
      if (selectedMediums.length === 0) {
        alert("Please select at least one medium.");
        setIsGenerating(false);
        return;
      }

      itemsToProcess = selectedMediums.map(medium => {
        const mediumName = medium === MarketingMedium.CUSTOM 
          ? (customMediumPrompt || "Creative Product Display") 
          : medium;
          
        // Construct a clean, direct prompt for the vision model
        const styleInstruction = stylingPrompt ? `Style: ${stylingPrompt}.` : '';
        const prompt = `Generate a photorealistic image of the product shown in the input image placed on a ${mediumName}. ${styleInstruction} Ensure natural lighting and correct perspective.`;

        return {
          id: Math.random().toString(36).substr(2, 9),
          medium: medium === MarketingMedium.CUSTOM ? "Custom" : medium,
          prompt
        };
      });
    } else {
      // Edit Mode
      if (!editPrompt.trim()) {
        alert("Please enter an edit instruction.");
        setIsGenerating(false);
        return;
      }

      itemsToProcess = [{
        id: Math.random().toString(36).substr(2, 9),
        medium: 'AI Edit',
        // Direct instruction for editing
        prompt: `Edit this image according to the following instruction: ${editPrompt}`
      }];
    }

    // Add placeholders
    const newPlaceholders: GeneratedResult[] = itemsToProcess.map(item => ({
      id: item.id,
      medium: item.medium,
      imageUrl: null,
      loading: true,
      error: null,
      timestamp: Date.now(),
    }));

    setResults(prev => [...newPlaceholders, ...prev]);

    // Process concurrently
    const promises = itemsToProcess.map(async (item) => {
      try {
        const imageUrl = await generateImage(sourceImage, item.prompt);

        setResults(prev => prev.map(r => 
          r.id === item.id 
            ? { ...r, loading: false, imageUrl } 
            : r
        ));
      } catch (error: any) {
        setResults(prev => prev.map(r => 
          r.id === item.id 
            ? { ...r, loading: false, error: error.message || "Failed to generate" } 
            : r
        ));
      }
    });

    await Promise.allSettled(promises);
    setIsGenerating(false);
  };

  const handleClear = () => {
    setSourceImage(null);
    setResults([]);
    setStylingPrompt('');
    setEditPrompt('');
  };

  const isFormValid = () => {
    if (!sourceImage || isGenerating) return false;
    if (mode === 'marketing') return selectedMediums.length > 0;
    if (mode === 'edit') return editPrompt.trim().length > 0;
    return false;
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 selection:bg-blue-500/30">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <Sparkles className="text-white w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
              ProductVis AI
            </h1>
          </div>
          <div className="flex items-center gap-4">
             <span className="text-xs bg-blue-500/10 text-blue-400 px-2 py-1 rounded border border-blue-500/20">Gemini 2.5 Flash Image</span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Sidebar: Controls */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Mode Switcher */}
            <div className="bg-slate-800 p-1 rounded-xl flex gap-1 shadow-sm border border-slate-700">
              <button 
                onClick={() => setMode('marketing')}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  mode === 'marketing' 
                    ? 'bg-blue-600 text-white shadow-md' 
                    : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
                }`}
              >
                <Layout size={16} />
                Mockups
              </button>
              <button 
                onClick={() => setMode('edit')}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  mode === 'edit' 
                    ? 'bg-purple-600 text-white shadow-md' 
                    : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
                }`}
              >
                <Palette size={16} />
                Editor
              </button>
            </div>

            {/* 1. Image Upload */}
            <div className="bg-slate-800/50 rounded-2xl border border-slate-700 p-6 shadow-sm">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-slate-700 text-xs text-slate-300">1</span>
                Upload Image
              </h2>
              
              {!sourceImage ? (
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-slate-600 rounded-xl p-8 hover:border-blue-500 hover:bg-slate-700/30 transition-all cursor-pointer group text-center"
                >
                  <div className="w-12 h-12 rounded-full bg-slate-700 group-hover:bg-blue-600/20 text-slate-400 group-hover:text-blue-400 flex items-center justify-center mx-auto mb-4 transition-colors">
                    <Upload size={24} />
                  </div>
                  <p className="text-sm font-medium text-slate-300">Click to upload image</p>
                  <p className="text-xs text-slate-500 mt-1">PNG, JPG, WEBP up to 5MB</p>
                </div>
              ) : (
                <div className="relative group rounded-xl overflow-hidden border border-slate-600 bg-black/50 aspect-video flex items-center justify-center">
                  <img src={`data:${sourceImage.mimeType};base64,${sourceImage.base64}`} alt="Source" className="max-h-full max-w-full object-contain" />
                  <button 
                    onClick={() => setSourceImage(null)}
                    className="absolute top-2 right-2 p-1.5 bg-black/50 hover:bg-red-500/80 rounded-full text-white backdrop-blur-sm transition-colors"
                  >
                    <X size={16} />
                  </button>
                </div>
              )}
              <input 
                ref={fileInputRef}
                type="file" 
                accept="image/png, image/jpeg, image/webp, image/heic" 
                className="hidden" 
                onChange={handleFileChange} 
              />
            </div>

            {/* Dynamic Content based on Mode */}
            {mode === 'marketing' ? (
              <>
                <div className="bg-slate-800/50 rounded-2xl border border-slate-700 p-6 shadow-sm">
                  <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <span className="flex items-center justify-center w-6 h-6 rounded-full bg-slate-700 text-xs text-slate-300">2</span>
                    Choose Mediums
                  </h2>
                  <MediumSelector 
                    selectedMediums={selectedMediums} 
                    onToggle={toggleMedium} 
                  />
                  
                  {selectedMediums.includes(MarketingMedium.CUSTOM) && (
                    <div className="mt-4 animate-in fade-in slide-in-from-top-2">
                      <label className="text-xs text-slate-400 mb-1.5 block">Custom Scene Description</label>
                      <input
                        type="text"
                        value={customMediumPrompt}
                        onChange={(e) => setCustomMediumPrompt(e.target.value)}
                        placeholder="e.g., A futuristic space station desk..."
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  )}
                </div>

                <div className="bg-slate-800/50 rounded-2xl border border-slate-700 p-6 shadow-sm">
                  <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <span className="flex items-center justify-center w-6 h-6 rounded-full bg-slate-700 text-xs text-slate-300">3</span>
                    Style & Generate
                  </h2>
                  <div className="mb-6">
                    <label className="flex items-center gap-2 text-sm font-medium text-slate-300 mb-2">
                      <Wand2 size={14} className="text-blue-400" />
                      Styling Instructions (Optional)
                    </label>
                    <textarea
                      value={stylingPrompt}
                      onChange={(e) => setStylingPrompt(e.target.value)}
                      placeholder="e.g., Add a retro filter, make it neon cyberpunk, or keep it minimal studio lighting..."
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 h-24 resize-none placeholder:text-slate-600"
                    />
                  </div>
                </div>
              </>
            ) : (
              <div className="bg-slate-800/50 rounded-2xl border border-slate-700 p-6 shadow-sm">
                 <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <span className="flex items-center justify-center w-6 h-6 rounded-full bg-slate-700 text-xs text-slate-300">2</span>
                    Edit Instruction
                  </h2>
                  <div className="mb-2">
                    <label className="flex items-center gap-2 text-sm font-medium text-slate-300 mb-2">
                      <Wand2 size={14} className="text-purple-400" />
                      What should we change?
                    </label>
                    <textarea
                      value={editPrompt}
                      onChange={(e) => setEditPrompt(e.target.value)}
                      placeholder="e.g., Add a vintage filter, remove the background, add snow..."
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-500 h-32 resize-none placeholder:text-slate-600"
                    />
                  </div>
              </div>
            )}

            {/* Global Generate Button */}
            <div className="pt-2">
                <button
                onClick={handleGenerate}
                disabled={!isFormValid()}
                className={`
                  w-full py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 font-semibold text-white shadow-lg transition-all
                  ${!isFormValid()
                    ? 'bg-slate-700 text-slate-400 cursor-not-allowed'
                    : mode === 'marketing'
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 shadow-blue-500/25 active:scale-[0.98]'
                      : 'bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:from-purple-500 hover:to-fuchsia-500 shadow-purple-500/25 active:scale-[0.98]'
                  }
                `}
              >
                {isGenerating ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Sparkles size={18} />
                    {mode === 'marketing' ? 'Generate Mockups' : 'Apply Edit'}
                  </>
                )}
              </button>
            </div>
            
            {!sourceImage && (
              <p className="text-xs text-center text-slate-500">Upload an image to start</p>
            )}

          </div>

          {/* Right Area: Results Gallery */}
          <div className="lg:col-span-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                <ImageIcon className={mode === 'marketing' ? "text-blue-500" : "text-purple-500"} />
                Gallery
              </h2>
              {results.length > 0 && (
                <button 
                  onClick={handleClear}
                  className="text-sm text-slate-400 hover:text-red-400 px-3 py-1.5 rounded-lg hover:bg-slate-800 transition-colors"
                >
                  Clear All
                </button>
              )}
            </div>

            {results.length === 0 ? (
              <div className="h-[400px] border-2 border-dashed border-slate-800 rounded-3xl flex flex-col items-center justify-center text-slate-600 p-8">
                <div className={`w-20 h-20 rounded-full bg-slate-800/50 flex items-center justify-center mb-4 ${mode === 'edit' ? 'text-purple-500/50' : 'text-blue-500/50'}`}>
                  <ImageIcon size={32} />
                </div>
                <h3 className="text-lg font-medium text-slate-400 mb-2">
                  {mode === 'marketing' ? 'No mockups generated yet' : 'No edits generated yet'}
                </h3>
                <p className="text-sm max-w-md text-center">
                  {mode === 'marketing' 
                    ? "Upload a product image and choose mediums to visualize your brand."
                    : "Upload an image and describe how you want AI to edit it."
                  }
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {results.map((result) => (
                  <ResultCard 
                    key={result.id} 
                    result={result} 
                    onImageClick={setLightboxImage}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Lightbox Modal */}
      {lightboxImage && (
        <div 
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-xl flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setLightboxImage(null)}
        >
          <button 
            className="absolute top-4 right-4 p-2 bg-white/10 rounded-full text-white hover:bg-white/20 transition-colors"
            onClick={() => setLightboxImage(null)}
          >
            <X size={24} />
          </button>
          <img 
            src={lightboxImage} 
            alt="Full view" 
            className="max-w-full max-h-screen object-contain rounded shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
};

export default App;