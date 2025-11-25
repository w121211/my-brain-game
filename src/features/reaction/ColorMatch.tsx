import { useState, useMemo } from 'react';
import type { GameProps } from '../../lib/gameRegistry';

const TOTAL_ROUNDS = 10;
const COLORS = [
    { name: 'RED', value: '#ef4444' },
    { name: 'BLUE', value: '#3b82f6' },
    { name: 'GREEN', value: '#22c55e' },
    { name: 'YELLOW', value: '#eab308' },
];

export const ColorMatch = ({ onCorrect, onWrong, onComplete }: GameProps) => {
    const [round, setRound] = useState(0);

    // Generate round data
    const currentRound = useMemo(() => {
        const textIndex = Math.floor(Math.random() * COLORS.length);
        let colorIndex = Math.floor(Math.random() * COLORS.length);

        // Ensure 50% chance of match vs mismatch? Or just random?
        // Stroop effect works best when they mismatch.
        // Let's just random.

        return {
            text: COLORS[textIndex].name,
            color: COLORS[colorIndex].value,
            correctColorName: COLORS[colorIndex].name // User must match the COLOR, not the text
        };
    }, [round]);

    const handleAnswer = (colorName: string) => {
        if (colorName === currentRound.correctColorName) {
            onCorrect();
            if (round < TOTAL_ROUNDS - 1) {
                setRound(r => r + 1);
            } else {
                onComplete();
            }
        } else {
            onWrong();
        }
    };

    return (
        <div className="flex flex-col items-center w-full max-w-md">
            <div className="text-gray-400 mb-4">
                Round {round + 1} / {TOTAL_ROUNDS}
            </div>

            <div className="text-xl mb-8">
                Tap the color of the ink!
            </div>

            <div
                className="text-6xl font-black mb-16 tracking-wider"
                style={{ color: currentRound.color }}
            >
                {currentRound.text}
            </div>

            <div className="grid grid-cols-2 gap-4 w-full">
                {COLORS.map((c) => (
                    <button
                        key={c.name}
                        onClick={() => handleAnswer(c.name)}
                        className="h-20 text-xl font-bold bg-gray-800 border-2 border-gray-700 rounded-xl hover:bg-gray-700 transition-colors"
                    >
                        {c.name}
                    </button>
                ))}
            </div>
        </div>
    );
};
