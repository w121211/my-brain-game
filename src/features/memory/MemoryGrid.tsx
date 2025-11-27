import { useState, useEffect } from 'react';
import type { GameProps } from '../../lib/gameRegistry';
import { GameShell } from '../../components/ui/GameShell';
import { useSound } from '../../hooks/useSound';

const GRID_SIZE = 3; // 3x3
const TOTAL_ROUNDS = 5;

export const MemoryGrid = ({ onCorrect, onWrong, onComplete }: GameProps) => {
    const [round, setRound] = useState(0);
    const [pattern, setPattern] = useState<number[]>([]);
    const [phase, setPhase] = useState<'memorize' | 'recall'>('memorize');
    const [userSelection, setUserSelection] = useState<number[]>([]);
    const [score, setScore] = useState(0);
    const [isShaking, setIsShaking] = useState(false);
    const { playSound } = useSound();

    // Generate pattern
    useEffect(() => {
        const count = 3 + Math.floor(round / 2); // Increase difficulty: 3, 3, 4, 4, 5
        const newPattern = new Set<number>();
        while (newPattern.size < count) {
            newPattern.add(Math.floor(Math.random() * (GRID_SIZE * GRID_SIZE)));
        }
        setPattern(Array.from(newPattern));
        setPhase('memorize');
        setUserSelection([]);

        // Show time scales with difficulty
        const showTime = 1000 + (round * 200);
        const timer = setTimeout(() => {
            setPhase('recall');
        }, showTime);

        return () => clearTimeout(timer);
    }, [round]);

    const handleCellClick = (index: number) => {
        if (phase !== 'recall') return;
        if (userSelection.includes(index)) return;
        if (isShaking) return;

        // Check if clicked wrong cell
        if (!pattern.includes(index)) {
            onWrong();
            setIsShaking(true);
            playSound('wrong');
            setTimeout(() => {
                setIsShaking(false);
                setUserSelection([]); // Reset selection on error to force recall
            }, 500);
            return;
        }

        // Correct cell
        playSound('click');
        const newSelection = [...userSelection, index];
        setUserSelection(newSelection);

        // Check if all found
        const allFound = pattern.every(p => newSelection.includes(p));
        if (allFound) {
            onCorrect(); // Trigger GameShell sound
            setScore(s => s + 100);
            if (round < TOTAL_ROUNDS - 1) {
                setTimeout(() => setRound(r => r + 1), 500);
            } else {
                onComplete();
            }
        }
    };

    return (
        <GameShell
            title="Memory Grid"
            score={score}
            totalQuestions={TOTAL_ROUNDS}
            currentQuestionIndex={round}
            shake={isShaking}
        >
            <div className="text-xl mb-8 h-8 font-bold text-blue-300">
                {phase === 'memorize' ? "Memorize the pattern!" : "Recall the pattern!"}
            </div>

            <div
                className="grid gap-4 bg-gray-800 p-4 rounded-2xl"
                style={{ gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))` }}
            >
                {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => {
                    const isPattern = pattern.includes(i);
                    const isSelected = userSelection.includes(i);

                    let bgClass = "bg-gray-700";
                    if (phase === 'memorize' && isPattern) bgClass = "bg-white shadow-[0_0_15px_rgba(255,255,255,0.5)]";
                    if (phase === 'recall' && isSelected) {
                        bgClass = isPattern ? "bg-green-500 shadow-[0_0_15px_rgba(34,197,94,0.5)]" : "bg-red-500";
                    }

                    return (
                        <button
                            key={i}
                            onClick={() => handleCellClick(i)}
                            className={`w-24 h-24 rounded-xl transition-all duration-200 ${bgClass} hover:scale-105 active:scale-95`}
                            disabled={phase === 'memorize'}
                        />
                    );
                })}
            </div>
        </GameShell>
    );
};
