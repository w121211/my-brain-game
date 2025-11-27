import { useState, useMemo, useEffect } from 'react';
import type { GameProps } from '../../lib/gameRegistry';
import { GameShell } from '../../components/ui/GameShell';
import { useSound } from '../../hooks/useSound';

const TOTAL_ROUNDS = 20;

type Category = {
    id: string;
    name: string;
    items: string[];
};

const CATEGORIES: Record<string, Category> = {
    food: { id: 'food', name: 'Food', items: ['🍎', '🍔', '🍕', '🥕', '🍦', '🍩', '🥦', '🍌'] },
    vehicle: { id: 'vehicle', name: 'Vehicle', items: ['🚗', '✈️', '🚀', '🚲', '🚌', '🚂', '🚁', '⛵'] },
    animal: { id: 'animal', name: 'Animal', items: ['🐶', '🐱', '🦁', '🐸', '🐼', '🦊', '🐰', '🐹'] },
    object: { id: 'object', name: 'Object', items: ['⌚', '📱', '💻', '📷', '💡', '🔑', '🎁', '📚'] },
    living: { id: 'living', name: 'Living', items: ['👶', '👨', '👩', '👴', '👵', '🐶', '🐱', '🦁', '🐸', '🌲', '🌻'] },
    nonliving: { id: 'nonliving', name: 'Non-Living', items: ['🚗', '✈️', '⌚', '📱', '💻', '🏠', '🗿', '💎'] }
};

export const SpeedSort = ({ onCorrect, onWrong, onComplete }: GameProps) => {
    const [round, setRound] = useState(0);
    const [score, setScore] = useState(0);
    const [isShaking, setIsShaking] = useState(false);
    const { playSound } = useSound();

    // Define Level Configs
    const levelConfig = useMemo(() => {
        if (round < 5) return { left: CATEGORIES.food, right: CATEGORIES.vehicle };
        if (round < 10) return { left: CATEGORIES.animal, right: CATEGORIES.object };
        if (round < 15) return { left: CATEGORIES.living, right: CATEGORIES.nonliving };
        // Random mix for last rounds? Or just harder version of living/nonliving
        return { left: CATEGORIES.food, right: CATEGORIES.animal }; // Food vs Animal
    }, [round]);

    // Generate Question
    const question = useMemo(() => {
        const isLeft = Math.random() > 0.5;
        const category = isLeft ? levelConfig.left : levelConfig.right;
        const item = category.items[Math.floor(Math.random() * category.items.length)];

        return {
            item,
            correctSide: isLeft ? 'left' : 'right'
        };
    }, [round, levelConfig]);

    const handleAnswer = (side: 'left' | 'right') => {
        if (isShaking) return;

        if (side === question.correctSide) {
            onCorrect();
            playSound('click');
            setScore(s => s + 100);
            if (round < TOTAL_ROUNDS - 1) {
                setRound(r => r + 1);
            } else {
                onComplete();
            }
        } else {
            onWrong();
            playSound('wrong');
            setIsShaking(true);
            setTimeout(() => setIsShaking(false), 200);
        }
    };

    // Keyboard support
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (isShaking) return;
            if (e.key === 'ArrowLeft') handleAnswer('left');
            if (e.key === 'ArrowRight') handleAnswer('right');
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [question, isShaking]);

    return (
        <GameShell
            title="Speed Sort"
            score={score}
            totalQuestions={TOTAL_ROUNDS}
            currentQuestionIndex={round}
            shake={isShaking}
        >
            <div className="flex justify-between w-full max-w-lg mb-12 px-8">
                <div className="text-2xl font-bold text-blue-400 flex flex-col items-center">
                    <span>← Left</span>
                    <span className="text-white text-lg mt-1">{levelConfig.left.name}</span>
                </div>
                <div className="text-2xl font-bold text-purple-400 flex flex-col items-center">
                    <span>Right →</span>
                    <span className="text-white text-lg mt-1">{levelConfig.right.name}</span>
                </div>
            </div>

            <div className="text-9xl mb-16 animate-bounce-in">
                {question.item}
            </div>

            <div className="grid grid-cols-2 gap-8 w-full max-w-lg">
                <button
                    onClick={() => handleAnswer('left')}
                    className="h-32 rounded-2xl bg-blue-900/50 border-4 border-blue-500 hover:bg-blue-800 transition-all active:scale-95 flex flex-col items-center justify-center group"
                >
                    <span className="text-4xl mb-2">←</span>
                    <span className="font-bold text-blue-200">{levelConfig.left.name}</span>
                </button>

                <button
                    onClick={() => handleAnswer('right')}
                    className="h-32 rounded-2xl bg-purple-900/50 border-4 border-purple-500 hover:bg-purple-800 transition-all active:scale-95 flex flex-col items-center justify-center group"
                >
                    <span className="text-4xl mb-2">→</span>
                    <span className="font-bold text-purple-200">{levelConfig.right.name}</span>
                </button>
            </div>

            <div className="mt-8 text-gray-500 text-sm">
                Tip: Use Left/Right Arrow keys
            </div>
        </GameShell>
    );
};
