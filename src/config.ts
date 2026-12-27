// All the numbers you'd want to tune live here.
// Distances are in pixels, times in seconds.

export const TILE = 48;
export const COLS = 16;
export const ROWS = 10;

export const START_CREDITS = 100;
export const START_LIVES = 10;

/** Corners of the enemy path, as [column, row]. Segments must be straight. */
export const WAYPOINTS: [number, number][] = [
    [0, 2],
    [4, 2],
    [4, 7],
    [9, 7],
    [9, 3],
    [15, 3],
];

export type turretDamageClass = 'explosive' | 'direct';

export interface TurretType {
    name: string;
    damageClass: turretDamageClass;
    cost: number;
    range: number,
    damage: number,
    cooldown: number,
    projectileSpeed: number,
    slowFactor: number,
    slowDuration: number,
    color: string,
    shotColor: string,
    impactRadius: number,
    splashRadius: number,
    barrelCenter: number[],
    barrelLength: number,
    upgrade?: TurretType,
}

export const TURRET: TurretType = {
    name: 'Cannon Turret',
    damageClass: 'explosive',
    cost: 50,
    range: 120,
    damage: 12,
    cooldown: 0.4,
    projectileSpeed: 420,
    slowFactor: 0,
    slowDuration: 0,
    color: '#5ac8ff',
    shotColor: '#5ac8ff',
    impactRadius: 4,
    splashRadius: 10,
    barrelCenter: [0],
    barrelLength: 0,
};

export const TURRET_SLOWING: TurretType = {
    name: 'Slowing Turret',
    damageClass: 'explosive',
    cost: 30,
    range: 150,
    damage: 2,
    cooldown: 1,
    projectileSpeed: 350,
    slowFactor: .5,
    slowDuration: 1.5,
    color: '#c77dff',
    shotColor: '#ffc615',
    impactRadius: 5,
    splashRadius: 20,
    barrelCenter: [0],
    barrelLength: 0,
};

const TURRET_FAST_BASE : TurretType = {
    name: 'Machine gun Emplacement',
    damageClass: 'direct',
    cost: 70,
    range: 100,
    damage: 4,
    cooldown: 0.1,
    projectileSpeed: 500,
    slowFactor: 0,
    slowDuration: 0,
    color: '#c12121',
    shotColor: '#6acd36',
    impactRadius: 2,
    splashRadius: 0,
    barrelCenter: [-12, 12],
    barrelLength: 16,
};
const FAST_LEVEL_3: TurretType = {
    ...TURRET_FAST_BASE,
    name: 'Level 3 Machine Gun Emplacement',
    cost: 70,
    damage: 6,
};
const FAST_LEVEL_2: TurretType = {
    ...TURRET_FAST_BASE,
    name: 'Level 2 Machine Gun Emplacement',
    cost: 50,
    damage: 5,
    upgrade: FAST_LEVEL_3,
};
export const TURRET_FAST: TurretType = {
    ...TURRET_FAST_BASE,
    name: 'Level 1 Machine Gun Emplacement',
    upgrade: FAST_LEVEL_2,
};

export const TURRET_SNIPER: TurretType = {
    name: 'Sniper Tower',
    damageClass: 'direct',
    cost: 80,
    range: 300,
    damage: 40,
    cooldown: 2,
    projectileSpeed: 800,
    slowFactor: 0,
    slowDuration: 0,
    color: '#2f8800',
    shotColor: '#ffffff',
    impactRadius: 3,
    splashRadius: 0,
    barrelCenter: [0],
    barrelLength: 0,
};

export const TURRET_MORTAR: TurretType = {
    name: 'Mortar Emplacement',
    damageClass: 'explosive',
    cost: 100,
    range: 300,
    damage: 50,
    cooldown: 5,
    projectileSpeed: 200,
    slowFactor: .5,
    slowDuration: 5,
    color: '#ff6828',
    shotColor: '#ff6828',
    impactRadius: 7,
    splashRadius: 60,
    barrelCenter: [0],
    barrelLength: 0,
};

export const TURRET_TYPES: TurretType[] = [TURRET, TURRET_SLOWING, TURRET_FAST, TURRET_SNIPER, TURRET_MORTAR];

export const DRONE = {
    speed: 70,
    baseHealth: 30,
    maxHealth: 1000,
    radius: 12,
    reward: 8,
    color: '#e80808',
};

export const DRONE_FAST = {
    speed: 100,
    baseHealth: 20,
    maxHealth: 500,
    radius: 9,
    reward: 10,
    color: '#c77dff',
};

const WAVE_RANGES = [
    {from: 0, drones: [DRONE], minCount: 6},
    {from: 3, drones: [DRONE_FAST], minCount: 10},
    {from: 5, drones: [DRONE, DRONE_FAST], minCount: 15},
]

export function waveFor(n: number)  {
    const unlocked = WAVE_RANGES.filter((r) => r.from <= n).at(-1)!;
    return {count: Math.round(unlocked.minCount + (n * 2)), healthMultiplier: (n * 0.2),interval: Math.max(0.2, 1.0 - n/5), drones: unlocked.drones};
}
