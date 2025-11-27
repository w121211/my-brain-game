import { useState, useEffect, useMemo } from 'react';
import type { GameProps } from '../../lib/gameRegistry';
import { GameShell } from '../../components/ui/GameShell';
import { useSound } from '../../hooks/useSound';

export const NumberSearch = ({ onWrong, onComplete }: GameProps) => {
    const [round, setRound] = useState(0);
    const [currentNumber, setCurrentNumber] = useState(1);
    const [score, setScore] = useState(0);
    const [startTime] = useState(Date.now());
    const [elapsedTime, setElapsedTime] = useState(0);
    const [isShaking, setIsShaking] = useState(false);
    const { playSound } = useSound();

    // Determine grid size based on round
    // Round 0: 3x3 (9)
    // Round 1: 4x4 (16)
    // Round 2+: 5x5 (25)
    const gridSize = round === 0 ? 3 : (round === 1 ? 4 : 5);
    const totalNumbers = gridSize * gridSize;

    // Generate shuffled numbers
    const numbers = useMemo(() => {
        return Array.from({ length: totalNumbers }, (_, i) => i + 1)
            .sort(() => Math.random() - 0.5);
    }, [round, totalNumbers]);

    useEffect(() => {
        const timer = setInterval(() => {
            setElapsedTime(Math.floor((Date.now() - startTime) / 1000));
        }, 1000);
        return () => clearInterval(timer);
    }, [startTime]);

    const handleNumberClick = (num: number) => {
        if (isShaking) return;

        if (num === currentNumber) {
            playSound('click');
            if (currentNumber === totalNumbers) {
                // Round Complete
                playSound('correct');
                setScore(s => s + (totalNumbers * 10)); // Bonus for completing grid

                if (round < 2) {
                    setRound(r => r + 1);
                    setCurrentNumber(1);
                } else {
                    // Game Complete
                    // Bonus for speed: max 1000 points, minus 10 points per second
                    const timeBonus = Math.max(0, 1000 - (elapsedTime * 10));
                    setScore(s => s + timeBonus);
                    onComplete();
                }
            } else {
                setCurrentNumber(n => n + 1);
                setScore(s => s + 10); // Small points per number
            }
        } else {
            onWrong();
            playSound('wrong');
            setIsShaking(true);
            setTimeout(() => setIsShaking(false), 500);
        }
    };

    return (
        <GameShell
            title="Number Search"
            score={score}
            totalQuestions={3} // 3 Rounds
            currentQuestionIndex={round}
            shake={isShaking}
        >
            <div className="flex justify-between w-full max-w-md mb-6 px-4">
                <div className="text-xl font-bold text-blue-400">
                    Find: <span className="text-3xl text-white">{currentNumber}</span>
                </div>
                <div className="text-xl font-mono text-gray-400">
                    {Math.floor(elapsedTime / 60)}:{(elapsedTime % 60).toString().padStart(2, '0')}
                </div>
            </div>

            <div
                className="grid gap-3 p-4 bg-gray-800/50 rounded-2xl border border-gray-700 transition-all duration-300"
                style={{ gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))` }}
            >
                {numbers.map((num) => {
                    const isFound = num < currentNumber;
                    return (
                        <button
                            key={num}
                            onClick={() => handleNumberClick(num)}
                            disabled={isFound}
                            className={`
                                w-12 h-12 sm:w-16 sm:h-16 rounded-xl text-xl sm:text-2xl font-bold transition-all duration-200
                                ${isFound
                                    ? 'bg-gray-900 text-gray-700 scale-90 opacity-50'
                                    : 'bg-gray-700 hover:bg-gray-600 text-white hover:scale-105 active:scale-95 shadow-lg'
                                }
                            `}
                        >
                            {num}
                        </button>
                    );
                })}
            </div>
        </GameShell>
    );
};
