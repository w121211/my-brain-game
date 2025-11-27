import { useState, useEffect, useMemo } from 'react';
import type { GameProps } from '../../lib/gameRegistry';
import { GameShell } from '../../components/ui/GameShell';
import { useSound } from '../../hooks/useSound';

const TOTAL_ROUNDS = 5;
const SHOW_TIME = 3000; // 3 seconds to memorize

const ITEMS = ['🍎', '🍌', '🥕', '🍞', '🥛', '🥚', '🧀', '🥦', '🍇', '🍉', '🍕', '🍔', '🍟', '🌭', '🍩', '🍪'];

export const WhatsMissing = ({ onCorrect, onWrong, onComplete }: GameProps) => {
    const [round, setRound] = useState(0);
    const [score, setScore] = useState(0);
    const [phase, setPhase] = useState<'memorize' | 'recall' | 'feedback'>('memorize');
    const [isShaking, setIsShaking] = useState(false);
    const [feedbackItem, setFeedbackItem] = useState<string | null>(null);
    const { playSound } = useSound();

    // Generate round data
    const roundData = useMemo(() => {
        const count = 3 + round; // Increase items: 3, 4, 5, 6, 7
        const shuffled = [...ITEMS].sort(() => Math.random() - 0.5);
        const currentItems = shuffled.slice(0, count);

        const missingIndex = Math.floor(Math.random() * count);
        const missingItem = currentItems[missingIndex];

        const itemsToMemorize = currentItems;
        const remainingItems = itemsToMemorize.filter(i => i !== missingItem);

        // Options: Correct Answer + 3 Distractors (items NOT in `itemsToMemorize`)
        const distractors = ITEMS.filter(i => !itemsToMemorize.includes(i)).sort(() => Math.random() - 0.5).slice(0, 3);
        const answerOptions = [missingItem, ...distractors].sort(() => Math.random() - 0.5);

        return {
            itemsToMemorize,
            remainingItems,
            missingItem,
            answerOptions
        };
    }, [round]);

    useEffect(() => {
        setPhase('memorize');
        setFeedbackItem(null);
        const timer = setTimeout(() => {
            setPhase('recall');
        }, SHOW_TIME);
        return () => clearTimeout(timer);
    }, [round]);

    const handleAnswer = (item: string) => {
        if (phase !== 'recall') return;
        if (isShaking) return;

        if (item === roundData.missingItem) {
            onCorrect();
            playSound('correct');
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
            setFeedbackItem(roundData.missingItem);
            setPhase('feedback');

            setTimeout(() => {
                setIsShaking(false);
                setFeedbackItem(null);
                // Reset round or move on?
                // Let's move on but no points? Or restart round?
                // Let's restart round for learning.
                setPhase('memorize');
                // Actually, if we restart, we should probably keep the same round index but re-trigger effect.
                // But `round` hasn't changed.
                // We can force re-mount or just reset phase.
                // But `roundData` is memoized on `round`. So it's the same data.
                // That's good! They get to try again with same data.
                setTimeout(() => setPhase('recall'), SHOW_TIME);
            }, 2000);
        }
    };

    return (
        <GameShell
            title="What's Missing?"
            score={score}
            totalQuestions={TOTAL_ROUNDS}
            currentQuestionIndex={round}
            shake={isShaking}
        >
            <div className="text-xl mb-8 h-8 font-bold text-blue-300">
                {phase === 'memorize' ? "Memorize these items!" : (phase === 'feedback' ? "Missed it!" : "What is missing?")}
            </div>

            <div className="flex flex-wrap justify-center gap-4 mb-12 min-h-[160px]">
                {phase === 'memorize' ? (
                    roundData.itemsToMemorize.map((item, i) => (
                        <div key={i} className="text-6xl animate-bounce-in" style={{ animationDelay: `${i * 100} ms` }}>
                            {item}
                        </div>
                    ))
                ) : (
                    roundData.remainingItems.map((item, i) => (
                        <div key={i} className="text-6xl opacity-80 grayscale-[0.3]">
                            {item}
                        </div>
                    ))
                )}
            </div>

            {phase === 'feedback' && (
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-gray-900/90 p-8 rounded-3xl border-4 border-red-500 flex flex-col items-center z-50 backdrop-blur-sm">
                    <div className="text-2xl text-red-400 mb-4 font-bold">The missing item was:</div>
                    <div className="text-8xl animate-bounce">{feedbackItem}</div>
                    <div className="text-sm text-gray-400 mt-4">Try again...</div>
                </div>
            )}

            {phase !== 'memorize' && (
                <div className="grid grid-cols-4 gap-4 w-full max-w-lg">
                    {roundData.answerOptions.map((opt) => (
                        <button
                            key={opt}
                            onClick={() => handleAnswer(opt)}
                            disabled={phase === 'feedback'}
                            className="h-24 text-5xl bg-gray-700 hover:bg-blue-600 rounded-xl transition-all active:scale-95 border border-gray-600 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {opt}
                        </button>
                    ))}
                </div>
            )}
        </GameShell>
    );
};
