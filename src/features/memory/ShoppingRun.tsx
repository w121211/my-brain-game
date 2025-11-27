import { useState, useEffect, useMemo } from 'react';
import type { GameProps } from '../../lib/gameRegistry';
import { GameShell } from '../../components/ui/GameShell';
import { useSound } from '../../hooks/useSound';

const TOTAL_ROUNDS = 5;
const SHOW_TIME = 3000; // 3 seconds to memorize list
const GRID_SIZE = 16; // 4x4

const ITEMS = [
    { id: 'apple', emoji: '🍎', name: 'Apple' },
    { id: 'banana', emoji: '🍌', name: 'Banana' },
    { id: 'carrot', emoji: '🥕', name: 'Carrot' },
    { id: 'bread', emoji: '🍞', name: 'Bread' },
    { id: 'milk', emoji: '🥛', name: 'Milk' },
    { id: 'egg', emoji: '🥚', name: 'Egg' },
    { id: 'cheese', emoji: '🧀', name: 'Cheese' },
    { id: 'broccoli', emoji: '🥦', name: 'Broccoli' },
    { id: 'grape', emoji: '🍇', name: 'Grape' },
    { id: 'watermelon', emoji: '🍉', name: 'Watermelon' },
    { id: 'pizza', emoji: '🍕', name: 'Pizza' },
    { id: 'burger', emoji: '🍔', name: 'Burger' },
    { id: 'fries', emoji: '🍟', name: 'Fries' },
    { id: 'hotdog', emoji: '🌭', name: 'Hotdog' },
    { id: 'donut', emoji: '🍩', name: 'Donut' },
    { id: 'cookie', emoji: '🍪', name: 'Cookie' },
    { id: 'icecream', emoji: '🍦', name: 'Ice Cream' },
    { id: 'cake', emoji: '🍰', name: 'Cake' },
    { id: 'coffee', emoji: '☕', name: 'Coffee' },
    { id: 'soda', emoji: '🥤', name: 'Soda' },
];

export const ShoppingRun = ({ onCorrect, onWrong, onComplete }: GameProps) => {
    const [round, setRound] = useState(0);
    const [score, setScore] = useState(0);
    const [phase, setPhase] = useState<'memorize' | 'recall'>('memorize');
    const [selectedItems, setSelectedItems] = useState<string[]>([]);
    const [isShaking, setIsShaking] = useState(false);
    const { playSound } = useSound();

    // Generate level data
    const { targetItems, allItems } = useMemo(() => {
        const targetCount = 3 + Math.floor(round / 2); // 3, 3, 4, 4, 5

        const shuffled = [...ITEMS].sort(() => Math.random() - 0.5);
        const targets = shuffled.slice(0, targetCount);

        // Fill the rest with distractors to always fill 16 slots
        const remaining = shuffled.slice(targetCount);
        // We need (16 - targetCount) distractors
        // If we don't have enough items in ITEMS, we might need to duplicate or add more ITEMS.
        // Currently ITEMS has 20, so 16 is fine.
        const distractors = remaining.slice(0, GRID_SIZE - targetCount);

        const gridItems = [...targets, ...distractors].sort(() => Math.random() - 0.5);

        return { targetItems: targets, allItems: gridItems };
    }, [round]);

    useEffect(() => {
        setPhase('memorize');
        setSelectedItems([]);
        const timer = setTimeout(() => {
            setPhase('recall');
        }, SHOW_TIME);
        return () => clearTimeout(timer);
    }, [round]);

    const handleItemClick = (itemId: string) => {
        if (phase !== 'recall') return;
        if (selectedItems.includes(itemId)) return;
        if (isShaking) return;

        const isCorrect = targetItems.some(t => t.id === itemId);

        if (isCorrect) {
            playSound('click');
            const newSelected = [...selectedItems, itemId];
            setSelectedItems(newSelected);
            onCorrect(); // Trigger GameShell sound (maybe redundant if we play click, but GameShell plays on score increase)

            // Check if all found
            if (newSelected.length === targetItems.length) {
                setScore(s => s + 100);
                if (round < TOTAL_ROUNDS - 1) {
                    setTimeout(() => setRound(r => r + 1), 500);
                } else {
                    onComplete();
                }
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
            title="Shopping Run"
            score={score}
            totalQuestions={TOTAL_ROUNDS}
            currentQuestionIndex={round}
            shake={isShaking}
        >
            <div className="text-xl mb-6 h-8 font-bold text-blue-300">
                {phase === 'memorize' ? `Memorize these ${targetItems.length} items!` : "Find the items!"}
            </div>

            {phase === 'memorize' ? (
                <div className="flex flex-wrap justify-center gap-6 p-8 bg-gray-800/50 rounded-3xl border-2 border-dashed border-gray-600 animate-pulse">
                    {targetItems.map(item => (
                        <div key={item.id} className="flex flex-col items-center">
                            <span className="text-6xl mb-2 drop-shadow-lg">{item.emoji}</span>
                            <span className="text-sm text-gray-400 font-medium">{item.name}</span>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-4 gap-4">
                    {allItems.map(item => {
                        const isSelected = selectedItems.includes(item.id);
                        return (
                            <button
                                key={item.id}
                                onClick={() => handleItemClick(item.id)}
                                disabled={isSelected}
                                className={`
                                    flex flex-col items-center justify-center p-4 rounded-xl transition-all duration-200
                                    ${isSelected
                                        ? 'bg-green-500/20 border-green-500 scale-95 opacity-50'
                                        : 'bg-gray-700 hover:bg-gray-600 border-transparent hover:scale-105 active:scale-95'
                                    }
                                    border-2
                                `}
                            >
                                <span className="text-4xl mb-1">{item.emoji}</span>
                            </button>
                        );
                    })}
                </div>
            )}
        </GameShell>
    );
};
