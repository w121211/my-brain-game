import { useState, useEffect } from 'react';
import type { GameProps } from '../../lib/gameRegistry';

const GRID_SIZE = 3; // 3x3
const TOTAL_ROUNDS = 5;
const SHOW_TIME = 1000; // 1 second to memorize

export const MemoryGrid = ({ onCorrect, onWrong, onComplete }: GameProps) => {
    const [round, setRound] = useState(0);
    const [pattern, setPattern] = useState<number[]>([]);
    const [phase, setPhase] = useState<'memorize' | 'recall'>('memorize');
    const [userSelection, setUserSelection] = useState<number[]>([]);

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

        const timer = setTimeout(() => {
            setPhase('recall');
        }, SHOW_TIME);

        return () => clearTimeout(timer);
    }, [round]);

    const handleCellClick = (index: number) => {
        if (phase !== 'recall') return;
        if (userSelection.includes(index)) return;

        const newSelection = [...userSelection, index];
        setUserSelection(newSelection);

        // Check if clicked wrong cell
        if (!pattern.includes(index)) {
            onWrong();
            // Reset round or just continue? 
            // "Penalty Logic: Adds +5 seconds to the timer for every wrong answer."
            // Let's just flash red and remove it? Or keep it?
            // Simple MVP: Just mark wrong, but let them continue trying to find the right ones?
            // Or fail the round?
            // Let's just add penalty and let them continue.
            return;
        } else {
            onCorrect(); // Maybe small positive feedback
        }

        // Check if all found
        const allFound = pattern.every(p => newSelection.includes(p));
        if (allFound) {
            if (round < TOTAL_ROUNDS - 1) {
                setTimeout(() => setRound(r => r + 1), 500);
            } else {
                onComplete();
            }
        }
    };

    return (
        <div className="flex flex-col items-center">
            <div className="text-gray-400 mb-4">
                Round {round + 1} / {TOTAL_ROUNDS}
            </div>

            <div className="text-xl mb-8 h-8">
                {phase === 'memorize' ? "Memorize!" : "Recall!"}
            </div>

            <div
                className="grid gap-4"
                style={{ gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))` }}
            >
                {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => {
                    const isPattern = pattern.includes(i);
                    const isSelected = userSelection.includes(i);

                    let bgClass = "bg-gray-700";
                    if (phase === 'memorize' && isPattern) bgClass = "bg-white";
                    if (phase === 'recall' && isSelected) {
                        bgClass = isPattern ? "bg-green-500" : "bg-red-500";
                    }

                    return (
                        <button
                            key={i}
                            onClick={() => handleCellClick(i)}
                            className={`w-20 h-20 rounded-lg transition-colors duration-200 ${bgClass}`}
                            disabled={phase === 'memorize'}
                        />
                    );
                })}
            </div>
        </div>
    );
};
