import { useState, useMemo, useEffect } from 'react';
import type { GameProps } from '../../lib/gameRegistry';
import { GameShell } from '../../components/ui/GameShell';
import { useSound } from '../../hooks/useSound';

const TOTAL_ROUNDS = 10;
const COLORS = [
    { name: 'RED', value: '#ef4444' },    // red-500
    { name: 'BLUE', value: '#3b82f6' },   // blue-500
    { name: 'GREEN', value: '#22c55e' },  // green-500
    { name: 'YELLOW', value: '#eab308' }, // yellow-500
    { name: 'PURPLE', value: '#a855f7' }, // purple-500
    { name: 'ORANGE', value: '#f97316' }, // orange-500
    { name: 'PINK', value: '#ec4899' },   // pink-500
    { name: 'CYAN', value: '#06b6d4' },   // cyan-500
];

export const ColorTrap = ({ onCorrect, onWrong, onComplete }: GameProps) => {
    const [round, setRound] = useState(0);
    const [score, setScore] = useState(0);
    const [isShaking, setIsShaking] = useState(false);
    const { } = useSound();

    // Generate question
    const question = useMemo(() => {
        const wordIndex = Math.floor(Math.random() * COLORS.length);
        const colorIndex = Math.floor(Math.random() * COLORS.length);
        const isMatchColor = Math.random() > 0.5; // Instruction: Match Color vs Match Word

        // Generate options
        const correctColor = isMatchColor ? COLORS[colorIndex] : COLORS[wordIndex];

        // Distractor should be different from correct answer
        let distractorIndex;
        do {
            distractorIndex = Math.floor(Math.random() * COLORS.length);
        } while (COLORS[distractorIndex].name === correctColor.name);

        const options = [correctColor, COLORS[distractorIndex]].sort(() => Math.random() - 0.5);

        return {
            word: COLORS[wordIndex].name,
            inkColor: COLORS[colorIndex].value,
            instruction: isMatchColor ? "Match the INK COLOR" : "Match the WORD",
            correctAnswer: correctColor.name,
            options
        };
    }, [round]);

    const handleAnswer = (selectedName: string) => {
        if (isShaking) return;

        if (selectedName === question.correctAnswer) {
            onCorrect();
            setScore(s => s + 100);
            if (round < TOTAL_ROUNDS - 1) {
                setRound(r => r + 1);
            } else {
                onComplete();
            }
        } else {
            onWrong();
            setIsShaking(true);
            setTimeout(() => setIsShaking(false), 500);
        }
    };

    // Keyboard support
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (isShaking) return;

            if (e.key === 'ArrowLeft') {
                handleAnswer(question.options[0].name);
            } else if (e.key === 'ArrowRight') {
                handleAnswer(question.options[1].name);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [question, isShaking]);

    return (
        <GameShell
            title="Color Trap"
            score={score}
            totalQuestions={TOTAL_ROUNDS}
            currentQuestionIndex={round}
            shake={isShaking}
        >
            <div className="text-2xl font-bold text-gray-400 mb-8 uppercase tracking-widest">
                {question.instruction}
            </div>

            <div
                className="text-8xl font-black mb-16 transition-all duration-300 transform hover:scale-105"
                style={{ color: question.inkColor, textShadow: '0 0 20px rgba(0,0,0,0.5)' }}
            >
                {question.word}
            </div>

            <div className="grid grid-cols-2 gap-8 w-full max-w-lg">
                {question.options.map((opt, index) => (
                    <button
                        key={opt.name}
                        onClick={() => handleAnswer(opt.name)}
                        className="relative h-32 rounded-2xl text-3xl font-bold bg-gray-800 border-2 border-gray-700 hover:bg-gray-700 hover:border-gray-500 transition-all active:scale-95 flex items-center justify-center group"
                    >
                        {opt.name}
                        <span className="absolute bottom-2 text-xs text-gray-500 opacity-0 group-hover:opacity-100 transition-opacity">
                            {index === 0 ? '← Left' : 'Right →'}
                        </span>
                    </button>
                ))}
            </div>

            <div className="mt-8 text-gray-500 text-sm">
                Tip: Use Left/Right Arrow keys
            </div>
        </GameShell>
    );
};
