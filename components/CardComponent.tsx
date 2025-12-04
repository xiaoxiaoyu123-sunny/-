import React from 'react';
import { Card, Suit } from '../types';
import { getCardLabel } from '../utils/gameLogic';

interface CardProps {
  card?: Card;
  hidden?: boolean;
  className?: string;
  flipped?: boolean;
}

export const CardComponent: React.FC<CardProps> = ({ card, hidden, className = "", flipped = false }) => {
  const isRed = card && (card.suit === Suit.Hearts || card.suit === Suit.Diamonds);

  if (hidden && !flipped) {
    return (
      <div className={`relative w-20 h-28 sm:w-24 sm:h-36 rounded-lg border-2 border-white/20 bg-blue-800 overflow-hidden card-shadow transform transition-all duration-500 hover:-translate-y-1 ${className}`}>
        {/* Back Pattern */}
        <div className="absolute inset-1 border border-dashed border-blue-400 opacity-50 rounded" />
        <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-10 h-10 rounded-full bg-blue-900 border border-blue-600 flex items-center justify-center opacity-80">
                <span className="text-white text-xs font-serif">🂠</span>
            </div>
        </div>
        <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.1)_50%,transparent_75%,transparent_100%)] bg-[length:10px_10px] opacity-20"></div>
      </div>
    );
  }

  if (!card) return <div className="w-20 h-28 sm:w-24 sm:h-36" />;

  return (
    <div className={`relative w-20 h-28 sm:w-24 sm:h-36 bg-white rounded-lg card-shadow flex flex-col justify-between p-2 select-none transform transition-all duration-500 hover:-translate-y-1 ${className}`}>
      <div className={`text-left leading-none ${isRed ? 'text-red-600' : 'text-slate-900'}`}>
        <div className="text-lg font-bold font-serif">{getCardLabel(card.value)}</div>
        <div className="text-sm">{card.suit}</div>
      </div>
      
      <div className={`absolute inset-0 flex justify-center items-center text-5xl opacity-20 ${isRed ? 'text-red-600' : 'text-slate-900'}`}>
        {card.suit}
      </div>

      <div className={`text-right leading-none transform rotate-180 ${isRed ? 'text-red-600' : 'text-slate-900'}`}>
        <div className="text-lg font-bold font-serif">{getCardLabel(card.value)}</div>
        <div className="text-sm">{card.suit}</div>
      </div>
    </div>
  );
};
