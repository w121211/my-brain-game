import type { ComponentType } from 'react';
import { QuickMath } from '../features/math/QuickMath';
import { ChangeMaker } from '../features/math/ChangeMaker';
import { MemoryGrid } from '../features/memory/MemoryGrid';
import { ShoppingRun } from '../features/memory/ShoppingRun';

import { ColorTrap } from '../features/attention/ColorTrap';
import { NumberSearch } from '../features/attention/NumberSearch';
import { MirrorClock } from '../features/attention/MirrorClock';
import { BlockCount } from '../features/attention/BlockCount';
import { WhatsMissing } from '../features/attention/WhatsMissing';

import { WhackAMole } from '../features/reaction/WhackAMole';
import { SpeedSort } from '../features/reaction/SpeedSort';
import { RPSMaster } from '../features/reaction/RPSMaster';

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
        id: 'math-quick',
        name: 'Quick Math',
        description: 'Solve simple math problems as fast as you can.',
        component: QuickMath,
    },
    {
        id: 'math-change',
        name: 'Change Maker',
        description: 'Calculate the correct change for the customer.',
        component: ChangeMaker,
    },
    {
        id: 'memory-grid',
        name: 'Memory Grid',
        description: 'Memorize the pattern and recall it.',
        component: MemoryGrid,
    },
    {
        id: 'memory-shop',
        name: 'Shopping Run',
        description: 'Memorize the shopping list and find the items.',
        component: ShoppingRun,
    },
    {
        id: 'attention-color',
        name: 'Color Trap',
        description: 'Match the ink color or the word as instructed.',
        component: ColorTrap,
    },
    {
        id: 'attention-number',
        name: 'Number Search',
        description: 'Find numbers in ascending order.',
        component: NumberSearch,
    },
    {
        id: 'attention-clock',
        name: 'Mirror Clock',
        description: 'Read the time on a mirrored clock.',
        component: MirrorClock,
    },
    {
        id: 'attention-block',
        name: 'Block Count',
        description: 'Count the stacked blocks.',
        component: BlockCount,
    },
    {
        id: 'attention-missing',
        name: 'What\'s Missing',
        description: 'Find the item that disappeared.',
        component: WhatsMissing,
    },
    {
        id: 'reaction-mole',
        name: 'Whack a Mole',
        description: 'Tap the mole as fast as you can!',
        component: WhackAMole,
    },
    {
        id: 'reaction-sort',
        name: 'Speed Sort',
        description: 'Categorize items: Food (Left) or Vehicle (Right).',
        component: SpeedSort,
    },
    {
        id: 'reaction-rps',
        name: 'RPS Master',
        description: 'Win or Lose against the opponent as instructed.',
        component: RPSMaster,
    },
];
