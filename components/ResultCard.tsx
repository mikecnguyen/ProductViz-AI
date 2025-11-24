import React from 'react';
import { GeneratedResult } from '../types';
import { Loader2, Download, AlertCircle, Maximize2 } from 'lucide-react';

interface ResultCardProps {
  result: GeneratedResult;
  onImageClick: (url: string) => void;
}

export const ResultCard: React.FC<ResultCardProps> = ({ result, onImageClick }) => {
  const handleDownload = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (result.imageUrl) {
      const link = document.createElement('a');
      link.href = result.imageUrl;
      link.download = `product-vis-${result.medium.toLowerCase().replace(/\s/g, '-')}-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="group relative bg-slate-800 rounded-xl overflow-hidden border border-slate-700 shadow-xl flex flex-col aspect-square">
      <div className="absolute top-0 left-0 right-0 p-3 z-10 bg-gradient-to-b from-black/70 to-transparent">
        <span className="text-xs font-bold text-white uppercase tracking-wider bg-black/50 px-2 py-1 rounded backdrop-blur-sm">
          {result.medium}
        </span>
      </div>

      <div className="flex-1 w-full h-full relative flex items-center justify-center bg-slate-900">
        {result.loading && (
          <div className="flex flex-col items-center gap-3 text-blue-400 animate-pulse">
            <Loader2 className="animate-spin h-8 w-8" />
            <span className="text-xs font-medium text-slate-400">Rendering...</span>
          </div>
        )}

        {result.error && (
          <div className="flex flex-col items-center gap-2 text-red-400 p-4 text-center">
            <AlertCircle className="h-8 w-8" />
            <span className="text-xs">{result.error}</span>
          </div>
        )}

        {result.imageUrl && !result.loading && (
          <>
            <img 
              src={result.imageUrl} 
              alt={result.medium} 
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 cursor-pointer"
              onClick={() => onImageClick(result.imageUrl!)}
            />
            {/* Overlay Actions */}
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-4">
              <button 
                onClick={() => onImageClick(result.imageUrl!)}
                className="p-2 bg-white/10 hover:bg-white/20 rounded-full text-white backdrop-blur-md transition-colors"
                title="View Fullscreen"
              >
                <Maximize2 size={20} />
              </button>
              <button 
                onClick={handleDownload}
                className="p-2 bg-blue-600 hover:bg-blue-500 rounded-full text-white shadow-lg shadow-blue-500/30 transition-colors"
                title="Download"
              >
                <Download size={20} />
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};