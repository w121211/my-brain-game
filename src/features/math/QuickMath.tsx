import { useState, useMemo } from 'react';
import type { GameProps } from '../../lib/gameRegistry';
import { GameShell } from '../../components/ui/GameShell';

const TOTAL_QUESTIONS = 10;

export const QuickMath = ({ onCorrect, onWrong, onComplete }: GameProps) => {
    const [questionIndex, setQuestionIndex] = useState(0);
    const [score, setScore] = useState(0);
    const [isShaking, setIsShaking] = useState(false);

    // Generate questions based on difficulty
    const questions = useMemo(() => {
        return Array.from({ length: TOTAL_QUESTIONS }).map((_, i) => {
            let a, b, op, result;

            if (i < 3) {
                // Level 1: Simple Addition (1-10)
                a = Math.floor(Math.random() * 10) + 1;
                b = Math.floor(Math.random() * 10) + 1;
                op = '+';
                result = a + b;
            } else if (i < 7) {
                // Level 2: Addition & Subtraction (1-20)
                a = Math.floor(Math.random() * 20) + 1;
                b = Math.floor(Math.random() * 20) + 1;
                op = Math.random() > 0.5 ? '+' : '-';
                result = op === '+' ? a + b : a - b;
                // Ensure positive for subtraction
                if (result < 0) {
                    const temp = a; a = b; b = temp;
                    result = a - b;
                }
            } else {
                // Level 3: Larger numbers or Multiplication
                if (Math.random() > 0.7) {
                    // Simple Multiplication (2-9)
                    a = Math.floor(Math.random() * 8) + 2;
                    b = Math.floor(Math.random() * 8) + 2;
                    op = '×';
                    result = a * b;
                } else {
                    // Larger Add/Sub (1-50)
                    a = Math.floor(Math.random() * 50) + 1;
                    b = Math.floor(Math.random() * 50) + 1;
                    op = Math.random() > 0.5 ? '+' : '-';
                    result = op === '+' ? a + b : a - b;
                    if (result < 0) {
                        const temp = a; a = b; b = temp;
                        result = a - b;
                    }
                }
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
        if (isShaking) return; // Prevent clicks during error animation

        if (val === currentQuestion.answer) {
            onCorrect();
            setScore(s => s + 100);
            if (questionIndex < TOTAL_QUESTIONS - 1) {
                setQuestionIndex(i => i + 1);
            } else {
                onComplete();
            }
        } else {
            onWrong();
            setIsShaking(true);
            setTimeout(() => setIsShaking(false), 500);
        }
    };

    return (
        <GameShell
            title="Quick Math"
            score={score}
            totalQuestions={TOTAL_QUESTIONS}
            currentQuestionIndex={questionIndex}
            shake={isShaking}
        >
            <div className="text-7xl font-black mb-12 bg-gradient-to-br from-white to-gray-400 bg-clip-text text-transparent drop-shadow-2xl">
                {currentQuestion.text} = ?
            </div>

            <div className="grid grid-cols-2 gap-4 w-full max-w-md">
                {options.map((opt) => (
                    <button
                        key={opt}
                        onClick={() => handleAnswer(opt)}
                        className="h-24 text-4xl font-bold bg-gray-700 hover:bg-blue-600 rounded-2xl transition-all active:scale-95 shadow-lg border border-gray-600 hover:border-blue-400"
                    >
                        {opt}
                    </button>
                ))}
            </div>
        </GameShell>
    );
};
