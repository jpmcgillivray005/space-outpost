import './style.css';
import {COLS, ROWS, TILE, TURRET, TURRET_SLOWING, TURRET_FAST, TURRET_SNIPER, TURRET_MORTAR, WAVES} from './config';
import {buildTurret, createGame, startWave, update} from './game';
import {render, type Tile} from './render';

const canvas = document.querySelector<HTMLCanvasElement>('#game')!;
const hud = document.querySelector<HTMLElement>('#hud')!;
const waveButton = document.querySelector<HTMLButtonElement>('#wave')!;
const restartButton = document.querySelector<HTMLButtonElement>('#restart')!;
const normalTurretButton = document.querySelector<HTMLButtonElement>('#pick-normal')!;
const slowingTurretButton = document.querySelector<HTMLButtonElement>('#pick-slowing')!;
const fastTurretButton = document.querySelector<HTMLButtonElement>('#pick-fast')!;
const sniperTurretButton  = document.querySelector<HTMLButtonElement>('#pick-sniper')!;
const mortarTurretButton = document.querySelector<HTMLButtonElement>('#pick-mortar')!;
const ctx = canvas.getContext('2d')!;

canvas.width = COLS * TILE;
canvas.height = ROWS * TILE;

let state = createGame();
let hover: Tile | undefined;
let selected = TURRET;

function tileAt(event: MouseEvent): Tile {
    // The canvas can be scaled by CSS, so convert from screen to canvas pixels.
    const box = canvas.getBoundingClientRect();
    return {
        col: Math.floor(((event.clientX - box.left) / box.width) * COLS),
        row: Math.floor(((event.clientY - box.top) / box.height) * ROWS),
    };
}

canvas.addEventListener('mousemove', (e) => (hover = tileAt(e)));
canvas.addEventListener('mouseleave', () => (hover = undefined));
canvas.addEventListener('click', (e) => {
    const {col, row} = tileAt(e);
    buildTurret(state, col, row, selected);
});
waveButton.addEventListener('click', () => startWave(state));
restartButton.addEventListener('click', () => (state = createGame()));
normalTurretButton.addEventListener('click', () => selected = TURRET);
slowingTurretButton.addEventListener('click', () => selected = TURRET_SLOWING);
fastTurretButton.addEventListener('click', () => selected = TURRET_FAST);
sniperTurretButton.addEventListener('click', () => selected = TURRET_SNIPER);
mortarTurretButton.addEventListener('click', () => selected = TURRET_MORTAR);

function updateHud(): void {
    const messages = {building: 'Build phase', wave: 'Incoming!', won: 'Outpost saved!', lost: 'Outpost lost'};
    const wave = Math.min(state.wave + 1, WAVES.length);
    hud.textContent = `Credits ${state.credits} (turret ${selected.cost}) · Lives ${state.lives} · Wave ${wave}/${WAVES.length} · ${messages[state.status]}`;
    waveButton.disabled = state.status !== 'building';
}

// Fixed timestep: the game runs at the same speed on any monitor.
const STEP = 1 / 60;
let last = performance.now();
let pending = 0;

function frame(now: number): void {
    // Cap the gap so a background tab doesn't fast-forward the game.
    pending += Math.min((now - last) / 1000, 0.25);
    last = now;
    while (pending >= STEP) {
        update(state, STEP);
        pending -= STEP;
    }
    render(ctx, state, hover, selected);
    updateHud();
    requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
