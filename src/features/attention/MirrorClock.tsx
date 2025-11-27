import { useState, useMemo } from 'react';
import type { GameProps } from '../../lib/gameRegistry';
import { GameShell } from '../../components/ui/GameShell';
import { useSound } from '../../hooks/useSound';

const TOTAL_ROUNDS = 5;

export const MirrorClock = ({ onCorrect, onWrong, onComplete }: GameProps) => {
    const [round, setRound] = useState(0);
    const [score, setScore] = useState(0);
    const [isShaking, setIsShaking] = useState(false);
    const { playSound } = useSound();

    // Generate question
    const question = useMemo(() => {
        // Generate random time
        // Round 0-1: 15 min intervals
        // Round 2+: 5 min intervals
        const interval = round < 2 ? 15 : 5;
        const hour = Math.floor(Math.random() * 12) + 1;
        const minute = Math.floor(Math.random() * (60 / interval)) * interval;

        const timeString = `${hour}:${minute.toString().padStart(2, '0')}`;

        // Generate options
        const options = new Set<string>([timeString]);
        while (options.size < 4) {
            const h = Math.floor(Math.random() * 12) + 1;
            const m = Math.floor(Math.random() * (60 / interval)) * interval;
            options.add(`${h}:${m.toString().padStart(2, '0')}`);
        }

        return {
            hour,
            minute,
            correctAnswer: timeString,
            options: Array.from(options).sort(() => Math.random() - 0.5)
        };
    }, [round]);

    const handleAnswer = (answer: string) => {
        if (isShaking) return;

        if (answer === question.correctAnswer) {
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
            setTimeout(() => setIsShaking(false), 500);
        }
    };

    // Calculate rotation degrees
    const hourDeg = (question.hour % 12) * 30 + (question.minute / 60) * 30;
    const minuteDeg = question.minute * 6;

    return (
        <GameShell
            title="Mirror Clock"
            score={score}
            totalQuestions={TOTAL_ROUNDS}
            currentQuestionIndex={round}
            shake={isShaking}
        >
            <div className="text-xl text-gray-400 mb-8">
                What time is it? (Mirrored!)
            </div>

            <div className="relative w-64 h-64 mb-12 transform -scale-x-100 bg-gray-200 rounded-full border-8 border-gray-700 shadow-2xl">
                {/* Clock Face Markers & Numbers */}
                {[...Array(12)].map((_, i) => {
                    const num = i === 0 ? 12 : i;
                    const rotation = i * 30;
                    return (
                        <div
                            key={i}
                            className="absolute w-full h-full left-0 top-0"
                            style={{ transform: `rotate(${rotation}deg)` }}
                        >
                            <div className="absolute w-1 h-4 bg-gray-800 left-1/2 top-2 -translate-x-1/2" />
                            <div
                                className="absolute left-1/2 top-8 -translate-x-1/2 text-xl font-bold text-gray-600"
                                style={{ transform: `rotate(-${rotation}deg)` }} // Counter-rotate number to keep it upright
                            >
                                {num}
                            </div>
                        </div>
                    );
                })}

                {/* Hour Hand */}
                <div
                    className="absolute w-2 h-16 bg-black left-1/2 top-1/2 -mt-16 -ml-1 rounded-full origin-bottom"
                    style={{ transform: `rotate(${hourDeg}deg)` }}
                />

                {/* Minute Hand */}
                <div
                    className="absolute w-1.5 h-24 bg-gray-800 left-1/2 top-1/2 -mt-24 -ml-0.5 rounded-full origin-bottom"
                    style={{ transform: `rotate(${minuteDeg}deg)` }}
                />

                {/* Center Dot */}
                <div className="absolute w-4 h-4 bg-red-500 rounded-full left-1/2 top-1/2 -ml-2 -mt-2 z-10" />
            </div>

            <div className="grid grid-cols-2 gap-4 w-full max-w-md">
                {question.options.map((opt) => (
                    <button
                        key={opt}
                        onClick={() => handleAnswer(opt)}
                        className="h-16 text-2xl font-bold bg-gray-700 hover:bg-blue-600 rounded-xl transition-all active:scale-95 border border-gray-600"
                    >
                        {opt}
                    </button>
                ))}
            </div>
        </GameShell>
    );
};
