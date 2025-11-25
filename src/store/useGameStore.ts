import { create } from 'zustand';
import type { Game } from '../lib/gameRegistry';

interface GameState {
    // Session State
    queue: Game[];
    currentIndex: number;
    isSessionActive: boolean;

    // Current Game State
    timer: number;
    penaltySeconds: number;

    // Actions
    setQueue: (games: Game[]) => void;
    startGame: () => void;
    nextGame: () => void;
    addPenalty: () => void;
    resetSession: () => void;

    // Computed
    getCurrentGame: () => Game | undefined;
    isFinished: () => boolean;
}

export const useGameStore = create<GameState>((set, get) => ({
    queue: [],
    currentIndex: 0,
    isSessionActive: false,
    timer: 0,
    penaltySeconds: 0,

    setQueue: (games) => set({ queue: games, currentIndex: 0, isSessionActive: false }),

    startGame: () => set({ isSessionActive: true, timer: 0, penaltySeconds: 0 }),

    nextGame: () => set((state) => ({
        currentIndex: state.currentIndex + 1,
        timer: 0,
        penaltySeconds: 0
    })),

    addPenalty: () => set((state) => ({ penaltySeconds: state.penaltySeconds + 5 })),

    resetSession: () => set({
        currentIndex: 0,
        isSessionActive: false,
        timer: 0,
        penaltySeconds: 0
    }),

    getCurrentGame: () => {
        const { queue, currentIndex } = get();
        return queue[currentIndex];
    },

    isFinished: () => {
        const { queue, currentIndex } = get();
        return queue.length > 0 && currentIndex >= queue.length;
    }
}));
