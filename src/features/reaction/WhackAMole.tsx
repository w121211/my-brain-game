import { useState, useEffect, useRef } from 'react';
import type { GameProps } from '../../lib/gameRegistry';
import { GameShell } from '../../components/ui/GameShell';
import { useSound } from '../../hooks/useSound';

const GAME_DURATION = 30; // 30 seconds
const GRID_SIZE = 9; // 3x3

export const WhackAMole = ({ onCorrect, onWrong, onComplete }: GameProps) => {
    const [score, setScore] = useState(0);
    const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
    const [activeMole, setActiveMole] = useState<number | null>(null);
    const [hitMole, setHitMole] = useState<number | null>(null);
    const [isShaking, setIsShaking] = useState(false);
    const { playSound } = useSound();

    const timerRef = useRef<number | undefined>(undefined);
    const moleTimerRef = useRef<number | undefined>(undefined);

    // Game Timer
    useEffect(() => {
        timerRef.current = window.setInterval(() => {
            setTimeLeft((t) => {
                if (t <= 1) {
                    clearInterval(timerRef.current);
                    clearTimeout(moleTimerRef.current);
                    onComplete();
                    return 0;
                }
                return t - 1;
            });
        }, 1000);

        return () => {
            clearInterval(timerRef.current);
            clearTimeout(moleTimerRef.current);
        };
    }, [onComplete]);

    // Mole Logic
    useEffect(() => {
        const showMole = () => {
            if (timeLeft <= 0) return;

            // Pick random hole
            let nextMole;
            do {
                nextMole = Math.floor(Math.random() * GRID_SIZE);
            } while (nextMole === activeMole);

            setActiveMole(nextMole);
            setHitMole(null); // Reset hit state for new mole

            // Speed increases as time decreases
            // Start: 1000ms, End: 400ms
            const speed = 400 + (timeLeft / GAME_DURATION) * 600;

            moleTimerRef.current = window.setTimeout(showMole, speed);
        };

        showMole();

        return () => clearTimeout(moleTimerRef.current);
    }, []); // Run once on mount, logic handles recursion

    const handleWhack = (index: number) => {
        if (timeLeft <= 0) return;

        if (index === activeMole) {
            // Hit!
            playSound('click'); // Or a specific 'whack' sound if available
            setScore(s => s + 100);
            setHitMole(index);
            setActiveMole(null); // Hide mole immediately
            onCorrect(); // Trigger global feedback

            // Trigger next mole immediately? Or wait for timer?
            // Let's wait for timer to keep rhythm, or maybe speed up?
            // Current logic: `showMole` is on a timeout loop. 
            // If we hit, we just hide it. The loop will spawn the next one eventually.
            // To make it responsive, we should probably cancel current timer and spawn next one faster?
            // But the loop is recursive. 
            // Let's just let the loop run.
        } else {
            // Miss!
            playSound('wrong');
            setIsShaking(true);
            setTimeout(() => setIsShaking(false), 200);
            onWrong();
            setScore(s => Math.max(0, s - 50));
        }
    };

    return (
        <GameShell
            title="Whack-a-Mole"
            score={score}
            currentQuestionIndex={undefined}
            shake={isShaking}
        >
            <div className="text-4xl font-mono font-bold text-yellow-400 mb-8">
                {timeLeft}s
            </div>

            <div className="grid grid-cols-3 gap-4 p-4 bg-green-900/30 rounded-3xl border-4 border-green-800">
                {Array.from({ length: GRID_SIZE }).map((_, i) => {
                    const isActive = i === activeMole;
                    const isHit = i === hitMole;

                    return (
                        <button
                            key={i}
                            onMouseDown={() => handleWhack(i)} // MouseDown for faster reaction than Click
                            className={`
                                w-24 h-24 rounded-full flex items-center justify-center text-4xl transition-all duration-100
                                ${isActive
                                    ? 'bg-amber-600 hover:bg-amber-500 cursor-pointer active:scale-95 shadow-[0_0_20px_rgba(217,119,6,0.5)]'
                                    : 'bg-gray-700'
                                }
                            `}
                        >
                            {isHit ? '💥' : (isActive ? '🐹' : '')}
                        </button>
                    );
                })}
            </div>
        </GameShell>
    );
};
