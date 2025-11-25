import { useEffect } from 'react';
import { useGameStore } from './store/useGameStore';
import { GAME_REGISTRY } from './lib/gameRegistry';
import { GameRunner } from './components/runner/GameRunner';

function App() {
  const { setQueue, isSessionActive, startGame } = useGameStore();

  useEffect(() => {
    // Initialize daily training queue
    setQueue(GAME_REGISTRY);
  }, [setQueue]);

  return (
    <div className="min-h-screen bg-[#242424] text-white flex flex-col items-center justify-center p-4 font-sans">
      {!isSessionActive ? (
        <div className="text-center space-y-8 max-w-lg w-full">
          <div className="space-y-2">
            <h1 className="text-5xl font-black tracking-tight bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
              BrainDaily
            </h1>
            <p className="text-xl text-gray-400 font-medium">
              Your daily 3-minute brain workout.
            </p>
          </div>

          <div className="bg-gray-800/50 p-6 rounded-2xl border border-gray-700 backdrop-blur-sm">
            <h3 className="font-bold text-lg mb-4 text-left text-gray-200">Today's Training</h3>
            <ul className="space-y-3">
              {GAME_REGISTRY.map((game, i) => (
                <li key={game.id} className="flex items-center bg-gray-800 p-3 rounded-xl border border-gray-700/50">
                  <span className="w-8 h-8 rounded-full bg-blue-600/20 text-blue-400 flex items-center justify-center font-bold mr-4 text-sm">
                    {i + 1}
                  </span>
                  <div className="text-left">
                    <div className="font-bold text-gray-200">{game.name}</div>
                    <div className="text-xs text-gray-500">{game.description}</div>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <button
            onClick={startGame}
            className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-xl font-bold rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-blue-900/20"
          >
            Start Training
          </button>
        </div>
      ) : (
        <GameRunner />
      )}
    </div>
  );
}

export default App;
