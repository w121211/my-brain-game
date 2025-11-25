import type { ComponentType } from 'react';
import { QuickMath } from '../features/math/QuickMath';
import { MemoryGrid } from '../features/memory/MemoryGrid';
import { ColorMatch } from '../features/reaction/ColorMatch';

export interface GameProps {
    onCorrect: () => void;
    onWrong: () => void;
    onComplete: () => void;
}

export interface Game {
    id: string;
    name: string;
    description: string;
    component: ComponentType<GameProps>;
}

export const GAME_REGISTRY: Game[] = [
    {
        id: 'math',
        name: 'Quick Math',
        description: 'Solve simple math problems as fast as you can.',
        component: QuickMath,
    },
    {
        id: 'memory',
        name: 'Memory Grid',
        description: 'Memorize the pattern and recall it.',
        component: MemoryGrid,
    },
    {
        id: 'color',
        name: 'Color Match',
        description: 'Match the ink color, not the word.',
        component: ColorMatch,
    },
];
