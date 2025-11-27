import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { useGameStore } from '../../store/useGameStore';
import { useSound } from '../../hooks/useSound';

interface GameShellProps {
    title: string;
    score: number;
    totalQuestions?: number;
    currentQuestionIndex?: number;
    children: ReactNode;
    className?: string;
    shake?: boolean;
}

export const GameShell = ({
    title,
    score,
    totalQuestions,
    currentQuestionIndex,
    children,
    className = "",
    shake = false
}: GameShellProps) => {
    const { resetSession } = useGameStore();
    const { playSound } = useSound();
    const prevScore = useRef(score);

    // Sound Effects
    useEffect(() => {
        if (score > prevScore.current) {
            playSound('correct');
        }
        prevScore.current = score;
    }, [score, playSound]);

    useEffect(() => {
        if (shake) {
            playSound('wrong');
        }
    }, [shake, playSound]);

    return (
        <div className={`flex flex-col items-center w-full max-w-2xl mx-auto p-6 ${className}`}>
            <div className={`w-full flex justify-between items-center mb-8 bg-gray-800/50 p-4 rounded-2xl border border-gray-700 transition-transform ${shake ? 'animate-shake border-red-500 bg-red-900/20' : ''}`}>
                <div>
                    <h2 className="text-xl font-bold text-gray-200">{title}</h2>
                    {totalQuestions && (
                        <div className="text-sm text-gray-400">
                            Question {(currentQuestionIndex ?? 0) + 1} / {totalQuestions}
                        </div>
                    )}
                </div>
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                        <div className="text-sm text-gray-400 uppercase tracking-wider font-bold">Score</div>
                        <div className="text-2xl font-mono font-bold text-blue-400">{score}</div>
                    </div>
                    <button
                        onClick={resetSession}
                        className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors"
                        title="Quit Game"
                    >
                        ✕
                    </button>
                </div>
            </div>

            <div className={`w-full flex flex-col items-center transition-opacity duration-200 ${shake ? 'opacity-50' : 'opacity-100'}`}>
                {children}
            </div>

            <style>{`
                @keyframes shake {
                    0%, 100% { transform: translateX(0); }
                    25% { transform: translateX(-5px); }
                    75% { transform: translateX(5px); }
                }
                .animate-shake {
                    animation: shake 0.2s ease-in-out 2;
                }
            `}</style>
        </div>
    );
};
