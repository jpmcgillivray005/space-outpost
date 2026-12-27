// Game rules only: no canvas or DOM here, so it can be unit tested.
import {COLS, DRONE, ROWS, START_CREDITS, START_LIVES, TILE, TurretType, waveFor} from './config';
import {PATH_LENGTH, isPathTile, pointAt, type Point} from './path';

export interface Enemy {
    hp: number;
    maxHp: number;
    distance: number;
    type: typeof DRONE;
    slowTimer: number;
    slowFactor: number;
}

export interface Turret extends Point {
    col: number;
    row: number;
    cooldown: number;
    type: TurretType;
    angle: number;
    shotsFired: number;
    spent: number;
}

export interface Projectile extends Point {
    target: Enemy;
    type: TurretType;
    aim: Point;
}

export interface ProjectileImpact extends Point {
    age: number;
    color: string;
    radius: number;
}

export interface GameState {
    status: 'building' | 'wave' | 'won' | 'lost';
    credits: number;
    lives: number;
    wave: number; // wave number from 0
    toSpawn: number;
    spawnTimer: number;
    enemies: Enemy[];
    turrets: Turret[];
    projectiles: Projectile[];
    impacts: ProjectileImpact[];
}

export function createGame(): GameState {
    return {
        status: 'building',
        credits: START_CREDITS,
        lives: START_LIVES,
        wave: 0,
        toSpawn: 0,
        spawnTimer: 0,
        enemies: [],
        turrets: [],
        projectiles: [],
        impacts: [],
    };
}

export function canBuild(state: GameState, col: number, row: number, type: TurretType): boolean {
    return (
        (state.status === 'building' || state.status === 'wave') &&
        col >= 0 &&
        col < COLS &&
        row >= 0 &&
        row < ROWS &&
        state.credits >= type.cost &&
        !isPathTile(col, row) &&
        !state.turrets.some((t) => t.col === col && t.row === row)
    );
}

export function buildTurret(state: GameState, col: number, row: number, type: TurretType): boolean {
    if (!canBuild(state, col, row, type)) return false;
    state.credits -= type.cost;
    state.turrets.push({
        col,
        row,
        x: col * TILE + TILE / 2,
        y: row * TILE + TILE / 2,
        cooldown: 0,
        type: type,
        angle: -Math.PI / 2,
        shotsFired: 0,
        spent: type.cost,
    });
    return true;
}

export function sellValue(state: GameState, turret: Turret): number {
    if (state.status === 'building' && turret.shotsFired === 0) {
        return turret.spent;
    }
    return Math.round(turret.spent / 2);
}

export function sellTurret(state: GameState, turret: Turret): void {
    if (!state.turrets.includes(turret)) return;
    state.credits += sellValue(state, turret);
    state.turrets = state.turrets.filter((t) => t !== turret);
}

export function moveCost(state: GameState, turret: Turret): number {
    if (state.status === 'building' && turret.shotsFired === 0) {
        return 0;
    }
    return Math.round(turret.spent / 4);
}

export function canMove(state: GameState, turret: Turret, col: number, row: number): boolean {
    return (
        (state.status === 'building' || state.status === 'wave') &&
        col >= 0 &&
        col < COLS &&
        row >= 0 &&
        row < ROWS &&
        state.credits >= moveCost(state ,turret) &&
        !isPathTile(col, row) &&
        !state.turrets.some((t) => t.col === col && t.row === row)
    );
}

export function moveTurret(state: GameState, turret: Turret, col: number, row: number): boolean {
    if (!canMove(state, turret, col, row)) return false;
    state.credits -= moveCost(state, turret);
    turret.col = col
    turret.row = row
    turret.x = (col * TILE + TILE / 2)
    turret.y = (row * TILE + TILE / 2)
    return true;
}

export function canUpgrade(state: GameState, turret: Turret): boolean {
    return (
        (state.status === 'building' || state.status === 'wave') &&
        turret.type.upgrade != undefined &&
        state.credits >= turret.type.upgrade.cost
    );
}

export function upgradeTurret(state: GameState, turret: Turret): boolean {
    if (!canUpgrade(state, turret)) return false;
    const nextLevel = turret.type.upgrade;
    if (!nextLevel) return false;
    state.credits -= nextLevel.cost;
    turret.spent += nextLevel.cost;
    turret.type = nextLevel;
    return true;
}

export function startWave(state: GameState): void {
    if (state.status !== 'building') return;
    state.status = 'wave';
    state.toSpawn = waveFor(state.wave).count;
    state.spawnTimer = 0;
}

/** Advance the simulation by `dt` seconds. */
export function update(state: GameState, dt: number): void {
    if (state.status !== 'wave') return;
    spawn(state, dt);
    moveEnemies(state, dt);
    fireTurrets(state, dt);
    moveProjectiles(state, dt);
    ageImpacts(state, dt);
    checkWaveEnd(state);
}

function spawn(state: GameState, dt: number): void {
    if (state.toSpawn === 0) return;
    state.spawnTimer -= dt;
    if (state.spawnTimer > 0) return;
    const {count, healthMultiplier, interval, drones} = waveFor(state.wave);
    const spawned = count - state.toSpawn;
    const drone = drones[spawned % drones.length];
    const multipliedHealth = Math.round(Math.min(drone.maxHealth, (drone.baseHealth + (drone.baseHealth * healthMultiplier))));
    state.enemies.push({hp: multipliedHealth, maxHp: multipliedHealth, distance: 0, type: drone, slowTimer: 0, slowFactor: 1});
    state.toSpawn--;
    state.spawnTimer = interval;
}

function moveEnemies(state: GameState, dt: number): void {
    for (const enemy of state.enemies) {
        enemy.slowTimer = Math.max(0, enemy.slowTimer - dt)
        const speed = enemy.slowTimer > 0 ? enemy.type.speed * enemy.slowFactor : enemy.type.speed;
        enemy.distance += dt * speed;
    }
    const leaked = state.enemies.filter((e) => e.distance >= PATH_LENGTH).length;
    state.lives = Math.max(0, state.lives - leaked);
    state.enemies = state.enemies.filter((e) => e.distance < PATH_LENGTH);
}

function enemyInRange(enemy: Enemy, center: Point, radius: number): boolean {
    const p = pointAt(enemy.distance);
    return (Math.hypot(p.x - center.x, p.y - center.y) <= radius);
}

export function calculateBarrelTip(turret: Turret, offset: number): Point {
        return {x: turret.x + Math.cos(turret.angle) * turret.type.barrelLength - Math.sin(turret.angle) * offset,
            y: turret.y + Math.sin(turret.angle) * turret.type.barrelLength + Math.cos(turret.angle) * offset};
}

function fireTurrets(state: GameState, dt: number): void {
    for (const turret of state.turrets) {
        turret.cooldown = Math.max(0, turret.cooldown - dt);
        if (turret.cooldown > 0) continue;

        // Target the enemy in range that is closest to the exit.
        let target: Enemy | undefined;
        let freshTarget: Enemy | undefined;
        for (const enemy of state.enemies) {
            if (enemyInRange(enemy, turret, turret.type.range) && (!target || enemy.distance > target.distance)) target = enemy;
            if (enemyInRange(enemy, turret, turret.type.range) && enemy.slowTimer === 0 && (!freshTarget || enemy.distance > freshTarget.distance)) freshTarget = enemy;
        }
        if (turret.type.slowDuration > 0 && freshTarget !== undefined) {
            target = freshTarget;
        }
        if (!target) continue;
        const p = pointAt(target.distance);
        turret.angle = Math.atan2(p.y - turret.y, p.x - turret.x);
        state.projectiles.push({...calculateBarrelTip(turret, turret.type.barrelCenter[turret.shotsFired % turret.type.barrelCenter.length]), target, type: turret.type, aim: pointAt(target.distance)});
        turret.cooldown = turret.type.cooldown;
        turret.shotsFired ++;
    }
}

function moveProjectiles(state: GameState, dt: number): void {
    state.projectiles = state.projectiles.filter((shot) => {

        // const goal = pointAt(shot.target.distance);
        const targetAlive = state.enemies.includes(shot.target);
        if (targetAlive) {
            shot.aim = pointAt(shot.target.distance);
        }
        const goal = shot.aim
        const gap = Math.hypot(goal.x - shot.x, goal.y - shot.y);
        const step = shot.type.projectileSpeed * dt;

        if (gap > step) {
            shot.x += ((goal.x - shot.x) / gap) * step;
            shot.y += ((goal.y - shot.y) / gap) * step;
            return true;
        }
        state.impacts.push({
            x: shot.aim.x,
            y: shot.aim.y,
            age: 0,
            radius: shot.type.impactRadius,
            color: shot.type.shotColor
        });
        const splashVictims = shot.type.damageClass === 'explosive' ? state.enemies.filter((e) => enemyInRange(e, shot.aim, shot.type.splashRadius)) : targetAlive ? [shot.target] : [];
        for (const victim of splashVictims) {
            victim.hp -= shot.type.damage;
            if (victim.hp <= 0) {
                state.credits += victim.type.reward;
                state.enemies = state.enemies.filter((e) => e !== victim);
            }
            if (shot.type.slowDuration > 0) {
                victim.slowTimer = shot.type.slowDuration;
            }
            if (shot.type.slowFactor > 0) {
                victim.slowFactor = shot.type.slowFactor;
            }
        }
        return false;
    });
}

function ageImpacts (state: GameState, dt: number): void {
    for (const impact of state.impacts) {
        impact.age += dt;
    }
    state.impacts = state.impacts.filter((e) => e.age < 0.25);
}

function checkWaveEnd(state: GameState): void {
    if (state.lives === 0) {
        state.status = 'lost';
        return;
    }
    if (state.toSpawn > 0 || state.enemies.length > 0) return;
    state.projectiles = [];
    state.impacts = [];
    state.wave++;
    state.status = 'building';
}
