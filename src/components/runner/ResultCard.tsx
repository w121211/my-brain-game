import React from 'react';

interface ResultCardProps {
    time: number;
    errors: number;
    onNext: () => void;
    isLastGame: boolean;
}

export const ResultCard: React.FC<ResultCardProps> = ({ time, errors, onNext, isLastGame }) => {
    const penaltyTime = errors * 5;
    const finalScore = time + penaltyTime;

    return (
        <div className="flex flex-col items-center justify-center p-8 space-y-6 bg-gray-800 rounded-xl shadow-lg max-w-md w-full mx-auto mt-10">
            <h2 className="text-3xl font-bold text-white">
                {isLastGame ? "Daily Training Complete!" : "Level Complete!"}
            </h2>

            <div className="w-full space-y-4">
                <div className="flex justify-between text-xl text-gray-300">
                    <span>Time:</span>
                    <span>{time}s</span>
                </div>
                <div className="flex justify-between text-xl text-red-400">
                    <span>Penalty ({errors}x):</span>
                    <span>+{penaltyTime}s</span>
                </div>
                <div className="h-px bg-gray-600 my-2" />
                <div className="flex justify-between text-4xl font-bold text-green-400">
                    <span>Score:</span>
                    <span>{finalScore}s</span>
                </div>
            </div>

            <button
                onClick={onNext}
                className="w-full py-4 text-xl font-bold text-white bg-blue-600 rounded-lg hover:bg-blue-500 transition-colors"
            >
                {isLastGame ? "Finish" : "Next Game"}
            </button>
        </div>
    );
};
