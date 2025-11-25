import { useEffect, useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import { saveGameResult } from '../../lib/storage';
import { ResultCard } from './ResultCard';

export const GameRunner = () => {
    const {
        getCurrentGame,
        isFinished,
        timer,
        penaltySeconds,
        addPenalty,
        nextGame,
        isSessionActive,
        queue
    } = useGameStore();

    const [showResult, setShowResult] = useState(false);
    const [lastResult, setLastResult] = useState({ time: 0, errors: 0 });

    // Timer Logic
    useEffect(() => {
        let interval: number;
        if (isSessionActive && !showResult && !isFinished()) {
            interval = setInterval(() => {
                useGameStore.setState((state) => ({ timer: state.timer + 1 }));
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [isSessionActive, showResult, isFinished]);

    const currentGame = getCurrentGame();

    const handleComplete = () => {
        const errors = penaltySeconds / 5;
        saveGameResult(currentGame!.id, timer, errors);
        setLastResult({ time: timer, errors });
        setShowResult(true);
    };

    const handleNext = () => {
        setShowResult(false);
        nextGame();
    };

    if (!isSessionActive) return null;

    if (showResult) {
        const isLast = !currentGame || (queue.indexOf(currentGame) === queue.length - 1);
        return (
            <ResultCard
                time={lastResult.time}
                errors={lastResult.errors}
                onNext={handleNext}
                isLastGame={isLast}
            />
        );
    }

    if (isFinished()) {
        // This state might be transient if handleNext calls nextGame which makes isFinished true
        // But usually we want to show a final summary or return to home.
        // For now, let's assume the parent App handles the "Finished" state by checking isFinished()
        // or we render a "All Done" message here.
        return (
            <div className="text-center mt-20">
                <h1 className="text-4xl font-bold mb-4">Great Job!</h1>
                <p className="text-xl text-gray-400">Come back tomorrow for more.</p>
                <button
                    onClick={() => window.location.reload()}
                    className="mt-8 px-6 py-3 bg-gray-700 rounded-lg hover:bg-gray-600"
                >
                    Back to Home
                </button>
            </div>
        );
    }

    if (!currentGame) return <div>Loading...</div>;

    const GameComponent = currentGame.component;

    return (
        <div className="game-runner w-full max-w-2xl mx-auto p-4">
            {/* HUD */}
            <div className="flex justify-between items-center mb-8 p-4 bg-gray-800 rounded-lg">
                <div className="text-2xl font-mono">
                    ⏱️ {timer}s
                </div>
                <div className="text-xl font-bold text-gray-400">
                    {currentGame.name}
                </div>
                <div className={`text-2xl font-mono ${penaltySeconds > 0 ? 'text-red-400' : 'text-gray-500'}`}>
                    ⚠️ +{penaltySeconds}s
                </div>
            </div>

            {/* Game Area */}
            <div className="game-area min-h-[400px] flex flex-col items-center justify-center">
                <GameComponent
                    onCorrect={() => { }}
                    onWrong={addPenalty}
                    onComplete={handleComplete}
                />
            </div>
        </div>
    );
};
