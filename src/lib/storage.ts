export interface GameResult {
    gameId: string;
    duration: number; // in seconds
    errors: number;
    timestamp: number;
}

const STORAGE_KEY = 'braindaily_results';

export const saveGameResult = (gameId: string, duration: number, errors: number) => {
    const result: GameResult = {
        gameId,
        duration,
        errors,
        timestamp: Date.now(),
    };

    const existing = getResults();
    existing.push(result);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(existing));
};

export const getResults = (): GameResult[] => {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
};

export const getDailyProgress = (): string[] => {
    const results = getResults();
    const today = new Date().toDateString();

    return results
        .filter(r => new Date(r.timestamp).toDateString() === today)
        .map(r => r.gameId);
};
