import React from 'react';
import { MarketingMedium } from '../types';
import { Check, Square, SquareCheck } from 'lucide-react';

interface MediumSelectorProps {
  selectedMediums: MarketingMedium[];
  onToggle: (medium: MarketingMedium) => void;
}

const AVAILABLE_MEDIUMS = [
  { value: MarketingMedium.T_SHIRT, label: 'T-Shirt Mockup', icon: '👕' },
  { value: MarketingMedium.MUG, label: 'Coffee Mug', icon: '☕' },
  { value: MarketingMedium.BILLBOARD, label: 'Urban Billboard', icon: '🏙️' },
  { value: MarketingMedium.TOTE_BAG, label: 'Canvas Tote Bag', icon: '👜' },
  { value: MarketingMedium.MAGAZINE, label: 'Magazine Spread', icon: '📖' },
  { value: MarketingMedium.CUSTOM, label: 'Custom', icon: '✨' },
];

export const MediumSelector: React.FC<MediumSelectorProps> = ({ selectedMediums, onToggle }) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
      {AVAILABLE_MEDIUMS.map((m) => {
        const isSelected = selectedMediums.includes(m.value);
        return (
          <button
            key={m.value}
            onClick={() => onToggle(m.value)}
            className={`
              flex items-center gap-2 p-3 rounded-lg border text-sm font-medium transition-all text-left
              ${isSelected 
                ? 'bg-blue-600/20 border-blue-500 text-blue-200 shadow-sm shadow-blue-500/20' 
                : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-750 hover:border-slate-600'}
            `}
          >
            {/* Added flex-shrink-0 to prevent compression */}
            <div className={`
              w-5 h-5 flex-shrink-0 flex items-center justify-center rounded border
              ${isSelected ? 'bg-blue-500 border-blue-500 text-white' : 'border-slate-600 bg-slate-900'}
            `}>
              {isSelected ? <Check size={14} /> : null}
            </div>
            <span className="flex-1">{m.icon} {m.label}</span>
          </button>
        );
      })}
    </div>
  );
};