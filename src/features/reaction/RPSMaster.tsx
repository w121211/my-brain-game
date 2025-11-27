import { useState, useMemo } from 'react';
import type { GameProps } from '../../lib/gameRegistry';
import { GameShell } from '../../components/ui/GameShell';
import { useSound } from '../../hooks/useSound';

const TOTAL_ROUNDS = 10;
const HANDS = ['✊', '✋', '✌️'];

export const RPSMaster = ({ onCorrect, onWrong, onComplete }: GameProps) => {
    const [round, setRound] = useState(0);
    const [score, setScore] = useState(0);
    const [isShaking, setIsShaking] = useState(false);
    const { playSound } = useSound();

    // Generate Question
    const question = useMemo(() => {
        const opponentHand = HANDS[Math.floor(Math.random() * HANDS.length)];
        // Instructions: WIN, LOSE, DRAW
        const instructions = ['WIN', 'LOSE', 'DRAW'];
        const instruction = instructions[Math.floor(Math.random() * instructions.length)];

        return { opponentHand, instruction };
    }, [round]);

    const handleAnswer = (playerHand: string) => {
        if (isShaking) return;

        let isCorrect = false;
        const { opponentHand, instruction } = question;

        if (instruction === 'DRAW') {
            isCorrect = playerHand === opponentHand;
        } else if (instruction === 'WIN') {
            if (opponentHand === '✊') isCorrect = playerHand === '✋';
            if (opponentHand === '✋') isCorrect = playerHand === '✌️';
            if (opponentHand === '✌️') isCorrect = playerHand === '✊';
        } else { // LOSE
            if (opponentHand === '✊') isCorrect = playerHand === '✌️';
            if (opponentHand === '✋') isCorrect = playerHand === '✊';
            if (opponentHand === '✌️') isCorrect = playerHand === '✋';
        }

        if (isCorrect) {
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

    const getInstructionColor = (inst: string) => {
        switch (inst) {
            case 'WIN': return 'text-green-400';
            case 'LOSE': return 'text-red-400';
            case 'DRAW': return 'text-yellow-400';
            default: return 'text-white';
        }
    };

    return (
        <GameShell
            title="RPS Master"
            score={score}
            totalQuestions={TOTAL_ROUNDS}
            currentQuestionIndex={round}
            shake={isShaking}
        >
            <div className="flex flex-col items-center mb-12">
                <div className="text-2xl text-gray-400 mb-4 uppercase tracking-widest font-bold">
                    Opponent
                </div>
                <div className="text-9xl mb-8 animate-bounce-short">
                    {question.opponentHand}
                </div>
                <div className={`text-6xl font-black ${getInstructionColor(question.instruction)} drop-shadow-lg tracking-wider`}>
                    {question.instruction}
                </div>
            </div>

            <div className="grid grid-cols-3 gap-6 w-full max-w-lg">
                {HANDS.map((hand) => (
                    <button
                        key={hand}
                        onClick={() => handleAnswer(hand)}
                        className="h-24 text-6xl bg-gray-800 hover:bg-gray-700 rounded-2xl border-b-4 border-gray-950 active:border-b-0 active:translate-y-1 transition-all flex items-center justify-center shadow-xl"
                    >
                        {hand}
                    </button>
                ))}
            </div>
        </GameShell>
    );
};
