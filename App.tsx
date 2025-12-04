import React, { useState, useEffect } from 'react';
import { Player, GameStage, Card, GameMode } from './types';
import { createDeck, shuffleDeck, evaluateHand } from './utils/gameLogic';
import { PlayerSpot } from './components/PlayerSpot';
import { Play, Users, RefreshCw, Eye, Smartphone, Monitor, X, Edit2 } from 'lucide-react';
import { CardComponent } from './components/CardComponent';

const App: React.FC = () => {
  const [playerCount, setPlayerCount] = useState<number>(3);
  const [stage, setStage] = useState<GameStage>(GameStage.Setup);
  const [gameMode, setGameMode] = useState<GameMode>(GameMode.SinglePlayer);
  const [players, setPlayers] = useState<Player[]>([]);
  // Fix: Removed unused 'deck' variable by using comma skip
  const [, setDeck] = useState<Card[]>([]); 
  const [customNames, setCustomNames] = useState<string[]>([]);
  
  // State for Local Multiplayer Peeking
  const [peekingPlayer, setPeekingPlayer] = useState<Player | null>(null);

  // Update custom names array when player count changes
  useEffect(() => {
    setCustomNames(prev => {
      const newNames = [...prev];
      if (newNames.length < playerCount) {
        for (let i = newNames.length; i < playerCount; i++) {
          newNames[i] = gameMode === GameMode.SinglePlayer 
            ? (i === 0 ? "你" : `电脑 ${String.fromCharCode(64 + i)}`) 
            : `玩家 ${i + 1}`;
        }
      }
      return newNames.slice(0, playerCount);
    });
  }, [playerCount, gameMode]);

  const handleNameChange = (index: number, newName: string) => {
    const updated = [...customNames];
    updated[index] = newName;
    setCustomNames(updated);
  };

  const initializeGame = () => {
    const newPlayers: Player[] = [];
    
    if (gameMode === GameMode.SinglePlayer) {
      // Human
      newPlayers.push({
        id: 0,
        name: customNames[0] || '你',
        isHuman: true,
        hand: [],
        isWinner: false,
        chips: 1000,
      });

      // Bots
      for (let i = 0; i < playerCount - 1; i++) {
        newPlayers.push({
          id: i + 1,
          name: customNames[i + 1] || `电脑 ${i + 1}`,
          isHuman: false,
          hand: [],
          isWinner: false,
          chips: 1000,
        });
      }
    } else {
      // Local Multiplayer - All Humans
      for (let i = 0; i < playerCount; i++) {
        newPlayers.push({
          id: i,
          name: customNames[i] || `玩家 ${i + 1}`,
          isHuman: true,
          hand: [],
          isWinner: false,
          chips: 1000,
        });
      }
    }

    setPlayers(newPlayers);
    setDeck(shuffleDeck(createDeck()));
    setStage(GameStage.Playing); 
    dealCards(newPlayers);
  };

  const dealCards = (currentPlayers: Player[]) => {
    const newDeck = shuffleDeck(createDeck());
    const updatedPlayers = [...currentPlayers];
    
    updatedPlayers.forEach(p => {
        p.hand = [];
        p.isWinner = false;
        p.handResult = undefined;
    });

    let cardIdx = 0;
    for (let i = 0; i < 3; i++) {
        for (let j = 0; j < updatedPlayers.length; j++) {
            updatedPlayers[j].hand.push(newDeck[cardIdx]);
            cardIdx++;
        }
    }

    setDeck(newDeck.slice(cardIdx));
    setPlayers(updatedPlayers);
  };

  const handleReveal = () => {
    const evaluatedPlayers = players.map(player => {
        const result = evaluateHand(player.hand);
        return { ...player, handResult: result };
    });

    const sortedByScore = [...evaluatedPlayers].sort((a, b) => {
        return (b.handResult?.score || 0) - (a.handResult?.score || 0);
    });

    const highestScore = sortedByScore[0].handResult?.score || 0;

    const finalPlayers = evaluatedPlayers.map(p => ({
        ...p,
        isWinner: p.handResult?.score === highestScore
    }));

    setPlayers(finalPlayers);
    setStage(GameStage.Revealed);
  };

  const handleReset = () => {
    setStage(GameStage.Setup);
    setPlayers([]);
    setPeekingPlayer(null);
  };

  const handlePlayAgain = () => {
    const resetPlayers = players.map(p => ({
        ...p,
        hand: [],
        isWinner: false,
        handResult: undefined
    }));
    
    setStage(GameStage.Setup); 
    // Small delay to reset visual state before dealing
    setTimeout(() => {
        setPlayers(resetPlayers);
        setDeck(shuffleDeck(createDeck()));
        dealCards(resetPlayers);
        setStage(GameStage.Playing);
    }, 100);
  };

  // Local Multiplayer specific handler
  const handlePeekRequest = (player: Player) => {
      setPeekingPlayer(player);
  };

  return (
    <div className="min-h-screen w-full felt-texture flex flex-col text-slate-100 overflow-hidden">
      {/* Header */}
      <header className="w-full p-4 flex justify-between items-center bg-black/20 backdrop-blur-sm border-b border-white/10 z-20">
        <h1 className="text-2xl font-serif font-bold text-yellow-500 tracking-wider drop-shadow-md">
          炸金花
        </h1>
        {stage !== GameStage.Setup && (
             <button 
             onClick={handleReset}
             className="text-xs text-gray-400 hover:text-white underline"
           >
             退出游戏
           </button>
        )}
      </header>

      {/* Main Game Area */}
      <main className="flex-grow relative flex flex-col items-center justify-center p-4">
        
        {stage === GameStage.Setup && (
            <div className="bg-gray-900/90 p-6 sm:p-8 rounded-2xl shadow-2xl border border-gray-700 max-w-2xl w-full text-center z-30 animate-fade-in mx-4 max-h-[85vh] overflow-y-auto">
                <Users className="mx-auto mb-4 text-yellow-500" size={48} />
                <h2 className="text-3xl font-bold mb-6 text-white">新游戏</h2>
                
                {/* Game Mode Selection */}
                <div className="mb-6 grid grid-cols-2 gap-4">
                   <button 
                      onClick={() => setGameMode(GameMode.SinglePlayer)}
                      className={`p-4 rounded-xl border flex flex-col items-center justify-center gap-2 transition-all ${gameMode === GameMode.SinglePlayer ? 'bg-blue-600 border-blue-400 ring-2 ring-blue-400/50' : 'bg-gray-800 border-gray-600 hover:bg-gray-700'}`}
                   >
                      <Monitor size={24} />
                      <span className="font-bold text-sm">单人挑战</span>
                      <span className="text-xs opacity-70">VS 电脑</span>
                   </button>
                   <button 
                      onClick={() => setGameMode(GameMode.LocalMultiplayer)}
                      className={`p-4 rounded-xl border flex flex-col items-center justify-center gap-2 transition-all ${gameMode === GameMode.LocalMultiplayer ? 'bg-green-600 border-green-400 ring-2 ring-green-400/50' : 'bg-gray-800 border-gray-600 hover:bg-gray-700'}`}
                   >
                      <Smartphone size={24} />
                      <span className="font-bold text-sm">面对面联机</span>
                      <span className="text-xs opacity-70">线下聚会</span>
                   </button>
                </div>

                <div className="mb-6">
                    <label className="block text-gray-400 mb-3 text-sm uppercase tracking-wide">
                        选择人数
                    </label>
                    <div className="flex flex-wrap justify-center gap-2 sm:gap-3">
                        {[2, 3, 4, 5, 6, 7, 8].map(num => (
                            <button
                                key={num}
                                onClick={() => setPlayerCount(num)}
                                className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center text-lg font-bold transition-all duration-200
                                    ${playerCount === num 
                                        ? 'bg-yellow-500 text-black scale-110 shadow-lg shadow-yellow-500/50' 
                                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                                    }
                                `}
                            >
                                {num}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Name Editing Section */}
                <div className="mb-8">
                     <label className="block text-gray-400 mb-3 text-sm uppercase tracking-wide flex items-center justify-center gap-2">
                        <Edit2 size={14} /> 编辑玩家昵称
                    </label>
                    <div className="grid grid-cols-2 gap-3 text-left">
                        {Array.from({ length: playerCount }).map((_, idx) => (
                             <div key={idx} className="relative">
                                <input
                                    type="text"
                                    value={customNames[idx] || ''}
                                    onChange={(e) => handleNameChange(idx, e.target.value)}
                                    maxLength={8}
                                    className="w-full bg-gray-800 border border-gray-600 rounded-lg py-2 px-3 text-sm text-white focus:ring-2 focus:ring-yellow-500 focus:border-transparent outline-none"
                                    placeholder={`玩家 ${idx + 1}`}
                                />
                                <span className="absolute right-2 top-1/2 transform -translate-y-1/2 text-xs text-gray-500 pointer-events-none">
                                    {gameMode === GameMode.SinglePlayer && idx > 0 ? '(电脑)' : ''}
                                </span>
                             </div>
                        ))}
                    </div>
                </div>

                <button 
                    onClick={initializeGame}
                    className="w-full py-4 bg-gradient-to-r from-yellow-600 to-yellow-500 hover:from-yellow-500 hover:to-yellow-400 text-black font-bold text-xl rounded-xl shadow-lg transform transition-transform active:scale-95 flex items-center justify-center gap-2"
                >
                    <Play size={24} fill="currentColor" />
                    开始发牌
                </button>
            </div>
        )}

        {(stage === GameStage.Playing || stage === GameStage.Revealed) && (
            <div className="w-full max-w-6xl h-full flex flex-col justify-between relative">
                
                {/* Playing Area */}
                <div className="flex flex-wrap justify-center content-center gap-4 sm:gap-8 pt-4 min-h-[50vh]">
                    {players.map(player => (
                        <PlayerSpot 
                            key={player.id} 
                            player={player} 
                            stage={stage} 
                            gameMode={gameMode}
                            onPeek={handlePeekRequest}
                        />
                    ))}
                </div>

                {/* Center Pot Decoration */}
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 pointer-events-none opacity-20 -z-10">
                     <div className="w-48 h-48 sm:w-80 sm:h-80 border-4 border-yellow-500/30 rounded-full flex items-center justify-center animate-pulse-slow">
                        <span className="text-yellow-500/40 font-serif text-2xl tracking-widest text-center">炸<br/>金花</span>
                     </div>
                </div>

                {/* Controls */}
                <div className="h-24 flex justify-center items-end pb-4 gap-4 z-20">
                    {stage === GameStage.Playing && (
                        <button 
                            onClick={handleReveal}
                            className="px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-full shadow-lg border-b-4 border-blue-800 active:border-b-0 active:translate-y-1 transition-all flex items-center gap-2"
                        >
                            <Eye size={20} />
                            开牌比大小
                        </button>
                    )}
                    
                    {stage === GameStage.Revealed && (
                        <button 
                            onClick={handlePlayAgain}
                            className="px-8 py-3 bg-green-600 hover:bg-green-500 text-white font-bold rounded-full shadow-lg border-b-4 border-green-800 active:border-b-0 active:translate-y-1 transition-all flex items-center gap-2"
                        >
                            <RefreshCw size={20} />
                            再来一局
                        </button>
                    )}
                </div>
            </div>
        )}
        
        {/* Peek Modal for Local Multiplayer */}
        {peekingPlayer && (
            <div className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-4 backdrop-blur-md animate-fade-in">
                <div className="bg-gray-800 border border-gray-600 p-8 rounded-2xl max-w-lg w-full text-center relative shadow-2xl">
                    <button 
                        onClick={() => setPeekingPlayer(null)}
                        className="absolute top-4 right-4 text-gray-400 hover:text-white"
                    >
                        <X size={32} />
                    </button>

                    <h3 className="text-3xl font-bold text-yellow-500 mb-2">{peekingPlayer.name} 的手牌</h3>
                    <p className="text-red-400 mb-8 font-bold flex items-center justify-center gap-2">
                        <Eye size={16} /> 请确保其他人没有在偷看!
                    </p>
                    
                    <div className="flex justify-center gap-4 mb-8">
                        {peekingPlayer.hand.map((card, idx) => (
                            <CardComponent key={idx} card={card} flipped={true} className="scale-125" />
                        ))}
                    </div>
                    
                    <button 
                         onClick={() => setPeekingPlayer(null)}
                         className="w-full py-4 bg-gray-700 hover:bg-gray-600 text-white font-bold rounded-lg transition-colors text-lg"
                    >
                        关闭并传递设备
                    </button>
                </div>
            </div>
        )}

      </main>

      <footer className="p-2 text-center text-xs text-white/30 hidden sm:block">
          游戏模式: 单人挑战 (VS 电脑) | 面对面联机 (线下聚会)
      </footer>
    </div>
  );
};

export default App;