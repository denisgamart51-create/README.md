
import React, { useState, useEffect, useCallback } from 'react';
import { GameState, Puzzle, ScienceReward } from './types';
import { generateNewPuzzle, generateScienceReward } from './services/geminiService';
import PuzzleBoard from './components/PuzzleBoard';
import ScienceRewardView from './components/ScienceReward';
import StatusIndicator from './components/StatusIndicator';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.INITIAL);
  const [currentPuzzle, setCurrentPuzzle] = useState<Puzzle | null>(null);
  const [reward, setReward] = useState<ScienceReward | null>(null);
  const [difficulty, setDifficulty] = useState<string>('Expert');
  const [error, setError] = useState<string | null>(null);

  const startNewMission = async () => {
    try {
      setError(null);
      setGameState(GameState.LOADING_PUZZLE);
      const puzzle = await generateNewPuzzle(difficulty);
      setCurrentPuzzle(puzzle);
      setGameState(GameState.PLAYING);
    } catch (err) {
      console.error(err);
      setError("Failed to initialize quantum matrix. Please check your connection.");
      setGameState(GameState.INITIAL);
    }
  };

  const handleSolve = async () => {
    setGameState(GameState.SOLVED);
    try {
      const rewardData = await generateScienceReward(currentPuzzle?.mathConcept || 'Logic');
      setReward(rewardData);
      setTimeout(() => {
        setGameState(GameState.SHOWING_REWARD);
      }, 1500);
    } catch (err) {
      console.error("Reward fetch failed", err);
      // Fallback if reward fails
      setGameState(GameState.SHOWING_REWARD);
    }
  };

  const resetGame = () => {
    setGameState(GameState.INITIAL);
    setCurrentPuzzle(null);
    setReward(null);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 sm:p-8">
      {/* Background Decor */}
      <div className="fixed inset-0 -z-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-blue-900/10 via-transparent to-transparent pointer-events-none"></div>

      {/* Header */}
      <header className="mb-8 text-center">
        <div className="flex items-center justify-center gap-3 mb-2">
          <i className="fa-solid fa-microchip text-cyan-400 text-3xl animate-pulse"></i>
          <h1 className="text-4xl font-extrabold tracking-tighter gradient-text uppercase">
            LogiQuantum
          </h1>
        </div>
        <p className="text-gray-400 mono text-sm tracking-widest">DEDUCTION INTERFACE v2.5</p>
      </header>

      {/* Main Content Area */}
      <main className="w-full max-w-2xl">
        {gameState === GameState.INITIAL && (
          <div className="glass p-8 rounded-2xl text-center border-cyan-500/30 neon-border">
            <h2 className="text-2xl font-bold mb-4">Initialize Mission</h2>
            <p className="text-gray-400 mb-8 leading-relaxed">
              Welcome, Agent. Your task is to decode mathematical sequences and logical constraints to access secured scientific knowledge. Use your deduction skills to find the hidden numeric codes.
            </p>
            
            <div className="flex flex-col items-center gap-6">
              <div className="flex gap-2">
                {['Novice', 'Expert', 'Master'].map((level) => (
                  <button
                    key={level}
                    onClick={() => setDifficulty(level)}
                    className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                      difficulty === level 
                        ? 'bg-cyan-500 text-black shadow-[0_0_15px_rgba(34,211,238,0.5)]' 
                        : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>

              <button
                onClick={startNewMission}
                className="w-full sm:w-64 py-4 bg-white text-black font-bold rounded-xl hover:scale-105 active:scale-95 transition-all shadow-xl group"
              >
                START MISSION
                <i className="fa-solid fa-arrow-right ml-2 group-hover:translate-x-1 transition-transform"></i>
              </button>
            </div>
          </div>
        )}

        {gameState === GameState.LOADING_PUZZLE && (
          <div className="flex flex-col items-center justify-center p-12 glass rounded-2xl">
            <div className="w-16 h-16 border-4 border-cyan-500/20 border-t-cyan-500 rounded-full animate-spin mb-6"></div>
            <p className="mono text-cyan-400 animate-pulse-slow">ESTABLISHING QUANTUM LINK...</p>
            <p className="text-xs text-gray-500 mt-2">Generating logical constraints</p>
          </div>
        )}

        {(gameState === GameState.PLAYING || gameState === GameState.SOLVED) && currentPuzzle && (
          <PuzzleBoard 
            puzzle={currentPuzzle} 
            onSolve={handleSolve} 
            isSolving={gameState === GameState.SOLVED}
          />
        )}

        {gameState === GameState.SHOWING_REWARD && (
          <ScienceRewardView 
            reward={reward} 
            onContinue={resetGame} 
          />
        )}

        {error && (
          <div className="mt-4 p-4 bg-red-900/30 border border-red-500/50 rounded-lg text-red-200 text-sm text-center">
            {error}
          </div>
        )}
      </main>

      {/* Footer Status */}
      <StatusIndicator gameState={gameState} />
    </div>
  );
};

export default App;
