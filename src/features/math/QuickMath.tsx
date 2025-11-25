import { useState, useMemo } from 'react';
import type { GameProps } from '../../lib/gameRegistry';

const TOTAL_QUESTIONS = 10;

export const QuickMath = ({ onCorrect, onWrong, onComplete }: GameProps) => {
    const [questionIndex, setQuestionIndex] = useState(0);

    // Generate questions only once on mount
    const questions = useMemo(() => {
        return Array.from({ length: TOTAL_QUESTIONS }).map(() => {
            const a = Math.floor(Math.random() * 20) + 1;
            const b = Math.floor(Math.random() * 20) + 1;
            const op = Math.random() > 0.5 ? '+' : '-';
            let result = op === '+' ? a + b : a - b;

            // Ensure positive result for simplicity in MVP
            if (result < 0) {
                return { text: `${b} - ${a}`, answer: b - a };
            }
            return { text: `${a} ${op} ${b}`, answer: result };
        });
    }, []);

    const currentQuestion = questions[questionIndex];

    // Generate options
    const options = useMemo(() => {
        const ans = currentQuestion.answer;
        const opts = new Set<number>([ans]);
        while (opts.size < 4) {
            const offset = Math.floor(Math.random() * 10) - 5;
            if (offset !== 0) opts.add(ans + offset);
        }
        return Array.from(opts).sort(() => Math.random() - 0.5);
    }, [currentQuestion]);

    const handleAnswer = (val: number) => {
        if (val === currentQuestion.answer) {
            onCorrect();
            if (questionIndex < TOTAL_QUESTIONS - 1) {
                setQuestionIndex(i => i + 1);
            } else {
                onComplete();
            }
        } else {
            onWrong();
            // Optional: Shake effect or visual feedback
        }
    };

    return (
        <div className="flex flex-col items-center w-full max-w-md">
            <div className="text-gray-400 mb-4">
                Question {questionIndex + 1} / {TOTAL_QUESTIONS}
            </div>

            <div className="text-6xl font-bold mb-12">
                {currentQuestion.text} = ?
            </div>

            <div className="grid grid-cols-2 gap-4 w-full">
                {options.map((opt) => (
                    <button
                        key={opt}
                        onClick={() => handleAnswer(opt)}
                        className="h-24 text-3xl font-bold bg-gray-700 hover:bg-gray-600 rounded-xl transition-colors active:scale-95"
                    >
                        {opt}
                    </button>
                ))}
            </div>
        </div>
    );
};
