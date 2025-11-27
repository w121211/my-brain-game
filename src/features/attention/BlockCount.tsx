import { useState, useMemo } from 'react';
import type { GameProps } from '../../lib/gameRegistry';
import { GameShell } from '../../components/ui/GameShell';
import { useSound } from '../../hooks/useSound';

const TOTAL_ROUNDS = 5;

// Simple isometric cube renderer using SVG
const Cube = ({ x, y, z }: { x: number, y: number, z: number }) => {
    // Isometric projection
    const tileWidth = 40;
    const tileHeight = 24; // flattened for perspective
    const blockHeight = 30; // height of the block itself

    const screenX = (x - y) * tileWidth;
    const screenY = (x + y) * tileHeight - (z * blockHeight);

    return (
        <g transform={`translate(${screenX}, ${screenY})`}>
            {/* Top Face */}
            <path
                d={`M0 ${-blockHeight} l${tileWidth} ${tileHeight} l${-tileWidth} ${tileHeight} l${-tileWidth} ${-tileHeight} z`}
                fill="#60a5fa" // blue-400
                stroke="#1e3a8a" // blue-900
                strokeWidth="1"
            />
            {/* Right Face */}
            <path
                d={`M${tileWidth} ${-blockHeight + tileHeight} v${blockHeight} l${-tileWidth} ${tileHeight} v${-blockHeight} z`}
                fill="#2563eb" // blue-600
                stroke="#1e3a8a"
                strokeWidth="1"
            />
            {/* Left Face */}
            <path
                d={`M${-tileWidth} ${-blockHeight + tileHeight} v${blockHeight} l${tileWidth} ${tileHeight} v${-blockHeight} z`}
                fill="#3b82f6" // blue-500
                stroke="#1e3a8a"
                strokeWidth="1"
            />
        </g>
    );
};

export const BlockCount = ({ onCorrect, onWrong, onComplete }: GameProps) => {
    const [round, setRound] = useState(0);
    const [score, setScore] = useState(0);
    const [isShaking, setIsShaking] = useState(false);
    const { playSound } = useSound();

    // Generate question
    const question = useMemo(() => {
        // 3x3 grid
        const size = 3;
        const grid: number[][] = [];
        let totalBlocks = 0;

        // Fill grid with random heights
        // Round 0-1: Max height 3
        // Round 2-3: Max height 4
        // Round 4+: Max height 5
        const maxHeight = 3 + Math.floor(round / 2);

        for (let x = 0; x < size; x++) {
            grid[x] = [];
            for (let y = 0; y < size; y++) {
                // Higher chance for blocks in center, lower at edges?
                // Just random for now
                const height = Math.floor(Math.random() * (maxHeight + 1));
                grid[x][y] = height;
                totalBlocks += height;
            }
        }

        // Ensure non-zero
        if (totalBlocks === 0) {
            grid[1][1] = 1;
            totalBlocks = 1;
        }

        // Generate options
        const options = new Set<number>([totalBlocks]);
        while (options.size < 4) {
            const offset = Math.floor(Math.random() * 5) - 2;
            if (offset !== 0 && totalBlocks + offset > 0) {
                options.add(totalBlocks + offset);
            }
        }

        return {
            grid,
            totalBlocks,
            options: Array.from(options).sort((a, b) => a - b)
        };
    }, [round]);

    const handleAnswer = (ans: number) => {
        if (isShaking) return;

        if (ans === question.totalBlocks) {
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

    // Render blocks back-to-front (painters algorithm)
    const blocksToRender: { x: number, y: number, z: number }[] = [];
    for (let x = 0; x < 3; x++) {
        for (let y = 0; y < 3; y++) {
            const h = question.grid[x][y];
            for (let z = 0; z < h; z++) {
                blocksToRender.push({ x, y, z });
            }
        }
    }

    // Sort for painter's algorithm
    blocksToRender.sort((a, b) => {
        if (a.x + a.y !== b.x + b.y) return (a.x + a.y) - (b.x + b.y);
        return a.z - b.z;
    });

    return (
        <GameShell
            title="Block Count"
            score={score}
            totalQuestions={TOTAL_ROUNDS}
            currentQuestionIndex={round}
            shake={isShaking}
        >
            <div className="text-xl text-gray-400 mb-4">
                How many blocks?
            </div>

            <div className="relative w-full h-64 flex items-center justify-center mb-8">
                <svg width="300" height="250" viewBox="-150 -100 300 250" className="overflow-visible">
                    {blocksToRender.map((b, i) => (
                        <Cube key={i} x={b.x} y={b.y} z={b.z} />
                    ))}
                </svg>
            </div>

            <div className="grid grid-cols-4 gap-4 w-full max-w-lg">
                {question.options.map((opt) => (
                    <button
                        key={opt}
                        onClick={() => handleAnswer(opt)}
                        className="h-20 text-3xl font-bold bg-gray-700 hover:bg-blue-600 rounded-xl transition-all active:scale-95 border border-gray-600 shadow-lg"
                    >
                        {opt}
                    </button>
                ))}
            </div>
        </GameShell>
    );
};
