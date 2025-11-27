import { useState, useMemo, useEffect } from 'react';
import type { GameProps } from '../../lib/gameRegistry';
import { GameShell } from '../../components/ui/GameShell';

const TOTAL_ROUNDS = 5;
const COINS = [1, 5, 10, 50];

export const ChangeMaker = ({ onCorrect, onWrong: _onWrong, onComplete }: GameProps) => {
    const [round, setRound] = useState(0);
    const [score, setScore] = useState(0);
    const [selectedCoins, setSelectedCoins] = useState<number[]>([]);
    const [isShaking, setIsShaking] = useState(false);

    // Generate scenario
    const scenario = useMemo(() => {
        // Price between 10 and 99
        const price = Math.floor(Math.random() * 90) + 10;

        // Payment logic:
        // 50% chance of paying with next 100 (e.g. price 45 -> pay 100)
        // 30% chance of paying with next 50 (e.g. price 25 -> pay 50)
        // 20% chance of paying with exact + some (e.g. price 23 -> pay 30 or 50)
        // For simplicity, let's just pick a random bill/coin combo higher than price
        const possiblePayments = [20, 50, 100, 200].filter(p => p > price);
        const payment = possiblePayments[Math.floor(Math.random() * possiblePayments.length)] || 100;

        const targetChange = payment - price;

        return { price, payment, targetChange };
    }, [round]);

    const currentTotal = selectedCoins.reduce((a, b) => a + b, 0);

    const handleCoinClick = (value: number) => {
        const newTotal = currentTotal + value;
        if (newTotal > scenario.targetChange) {
            setIsShaking(true);
            setTimeout(() => setIsShaking(false), 500);
            return;
        }
        setSelectedCoins(prev => [...prev, value]);
    };

    const handleUndo = () => {
        setSelectedCoins(prev => prev.slice(0, -1));
    };

    const handleClear = () => {
        setSelectedCoins([]);
    };

    // Check answer automatically when total matches
    useEffect(() => {
        if (currentTotal === scenario.targetChange) {
            onCorrect();
            setScore(s => s + 100);
            setTimeout(() => {
                if (round < TOTAL_ROUNDS - 1) {
                    setRound(r => r + 1);
                    setSelectedCoins([]);
                } else {
                    onComplete();
                }
            }, 500);
        }
    }, [currentTotal, scenario.targetChange, onCorrect, onComplete, round]);

    return (
        <GameShell
            title="Change Maker"
            score={score}
            totalQuestions={TOTAL_ROUNDS}
            currentQuestionIndex={round}
            shake={isShaking}
        >
            <div className="text-center mb-8 space-y-2">
                <div className="text-gray-400 text-lg">Total Bill</div>
                <div className="text-5xl font-bold text-white">${scenario.price}</div>
                <div className="text-gray-400 text-lg mt-4">Paid</div>
                <div className="text-3xl font-bold text-green-400">${scenario.payment}</div>
            </div>

            <div className="bg-gray-800/80 p-6 rounded-2xl border border-gray-700 w-full mb-8">
                <div className="flex justify-between items-end mb-2">
                    <span className="text-gray-400">Change Due</span>
                    <span className="text-2xl font-bold text-blue-300">${scenario.targetChange}</span>
                </div>
                <div className="flex justify-between items-end border-t border-gray-700 pt-4">
                    <span className="text-gray-400">Your Change</span>
                    <span className={`text-4xl font-bold ${currentTotal === scenario.targetChange ? 'text-green-500' : 'text-white'}`}>
                        ${currentTotal}
                    </span>
                </div>
            </div>

            <div className="grid grid-cols-4 gap-4 mb-8">
                {COINS.map(coin => (
                    <button
                        key={coin}
                        onClick={() => handleCoinClick(coin)}
                        className="w-20 h-20 rounded-full bg-yellow-500/20 border-2 border-yellow-500/50 hover:bg-yellow-500/30 active:scale-95 transition-all flex items-center justify-center text-2xl font-bold text-yellow-200 shadow-[0_0_15px_rgba(234,179,8,0.2)]"
                    >
                        {coin}
                    </button>
                ))}
            </div>

            <div className="flex gap-4">
                <button
                    onClick={handleUndo}
                    disabled={selectedCoins.length === 0}
                    className="px-6 py-2 rounded-lg bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                    Undo
                </button>
                <button
                    onClick={handleClear}
                    disabled={selectedCoins.length === 0}
                    className="px-6 py-2 rounded-lg bg-red-900/30 text-red-400 hover:bg-red-900/50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                    Clear
                </button>
            </div>
        </GameShell>
    );
};
