import './style.css';
import {
    COLS,
    ROWS,
    TILE,
    TURRET,
    TurretType, TURRET_TYPES
} from './config';
import {buildTurret, createGame, startWave, update} from './game';
import {render, type Tile} from './render';

const canvas = document.querySelector<HTMLCanvasElement>('#game')!;
const hud = document.querySelector<HTMLElement>('#hud')!;
const waveButton = document.querySelector<HTMLButtonElement>('#wave')!;
const restartButton = document.querySelector<HTMLButtonElement>('#restart')!;
const turretButtonBox = document.querySelector<HTMLElement>('#turret-buttons')!;
const ctx = canvas.getContext('2d')!;


canvas.width = COLS * TILE;
canvas.height = ROWS * TILE;

let state = createGame();
let hover: Tile | undefined;
let selected = TURRET;

const choices = TURRET_TYPES.map((type, index) => {
    const button = document.createElement('button');
    button.textContent = `${index + 1}. ${type.name}`;
    button.addEventListener('click', () => selectTurret(type));
    turretButtonBox.appendChild(button);
    return {button, type};
});

function selectTurret(type: TurretType): void {
    selected = type;
    for (const choice of choices) {
        choice.button.classList.toggle('selected', choice.type === type);
    }
}

selectTurret(TURRET)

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
window.addEventListener('keyup', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
        startWave(state)
    }
});
waveButton.addEventListener('click', () => startWave(state));
restartButton.addEventListener('click', () => (state = createGame()));
window.addEventListener('keydown', (e) => {
    const index = Number(e.key) - 1;
    if (choices[index]) {
        selectTurret(TURRET_TYPES[index]);
    }
})

function updateHud(): void {
    const messages = {building: 'Build phase', wave: 'Incoming!', won: 'Outpost saved!', lost: 'Outpost lost'};
    const wave = Math.min(state.wave + 1);
    hud.textContent = `Credits ${state.credits} (${selected.name} ${selected.cost}) · Lives ${state.lives} · Wave ${wave} · Enemies left ${Math.max(state.toSpawn, state.enemies.length)} · ${messages[state.status]}`;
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
    render(ctx, state, selected, hover);
    updateHud();
    requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
