import React from 'react';
import { Player, GameStage, HandType, GameMode } from '../types';
import { CardComponent } from './CardComponent';
import { User, Cpu, Trophy, Eye } from 'lucide-react';

interface PlayerSpotProps {
  player: Player;
  stage: GameStage;
  gameMode: GameMode;
  onPeek?: (player: Player) => void;
}

export const PlayerSpot: React.FC<PlayerSpotProps> = ({ player, stage, gameMode, onPeek }) => {
  const isHuman = player.isHuman;
  
  // Visibility Logic:
  // 1. Revealed stage: Everyone sees everything.
  // 2. Playing stage:
  //    - Single Player: Human sees theirs, Bots hidden.
  //    - Local Multi: Everyone hidden (must peek), but we render the "Back" of the card.
  
  let showCards = false;

  if (stage === GameStage.Revealed) {
    showCards = true;
  } else if (stage === GameStage.Playing) {
    if (gameMode === GameMode.SinglePlayer && isHuman) {
      showCards = true;
    }
    // In Local Multiplayer, showCards remains false, we use the Peek button instead
  }

  const getHandResultColor = (type?: HandType) => {
    switch(type) {
      case HandType.Leopard: return 'text-yellow-400';
      case HandType.StraightFlush: return 'text-purple-400';
      case HandType.Flush: return 'text-blue-400';
      case HandType.Straight: return 'text-green-400';
      case HandType.Pair: return 'text-orange-300';
      default: return 'text-gray-300';
    }
  };

  return (
    <div className={`flex flex-col items-center transition-all duration-500 m-2 sm:m-4 ${player.isWinner ? 'scale-110 z-10' : 'scale-100 opacity-90'}`}>
      {/* Avatar Section */}
      <div className="relative mb-2">
        <div className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full border-4 flex items-center justify-center bg-gray-800 shadow-lg relative
          ${player.isWinner ? 'border-yellow-400 ring-4 ring-yellow-400/30' : 'border-gray-600'}
        `}>
          {isHuman ? <User className="text-white" size={28} /> : <Cpu className="text-gray-400" size={28} />}
          
          {/* Peek Indicator for Local Multiplayer */}
          {gameMode === GameMode.LocalMultiplayer && stage === GameStage.Playing && (
             <button 
                onClick={() => onPeek && onPeek(player)}
                className="absolute -right-2 -top-2 w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center border-2 border-white hover:bg-blue-500 hover:scale-110 transition-all shadow-md z-20"
                title="查看手牌"
             >
                <Eye size={16} className="text-white" />
             </button>
          )}
        </div>
        
        {player.isWinner && (
          <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 animate-bounce z-20">
            <Trophy className="text-yellow-400 drop-shadow-lg" fill="currentColor" size={32} />
          </div>
        )}
        
        <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 bg-black/80 px-3 py-0.5 rounded-full whitespace-nowrap border border-white/10 z-20 max-w-[120px] overflow-hidden text-ellipsis">
          <span className="text-white text-xs font-bold">{player.name}</span>
        </div>
      </div>

      {/* Cards Section */}
      <div className="flex -space-x-8 sm:-space-x-10 h-32 sm:h-40 items-center justify-center pt-2">
        {player.hand.length === 0 ? (
          <div className="w-20 h-28 sm:w-24 sm:h-36 opacity-0" />
        ) : (
          player.hand.map((card, idx) => (
            <div key={idx} className={`transform transition-transform duration-500 ${player.isWinner ? 'hover:-translate-y-4' : ''}`} style={{ transitionDelay: `${idx * 100}ms`}}>
              <CardComponent 
                card={card} 
                hidden={!showCards} 
                flipped={showCards} 
              />
            </div>
          ))
        )}
      </div>

      {/* Result Badge */}
      <div className="h-8 mt-1">
        {stage === GameStage.Revealed && player.handResult && (
           <div className={`px-3 py-1 rounded-full bg-black/60 backdrop-blur-sm border border-white/10 text-xs sm:text-sm font-bold shadow-lg whitespace-nowrap ${getHandResultColor(player.handResult.type)}`}>
             {player.handResult.description}
           </div>
        )}
        {stage === GameStage.Playing && gameMode === GameMode.LocalMultiplayer && (
            <div className="text-xs text-gray-500 font-medium">已盖牌</div>
        )}
      </div>
    </div>
  );
};