import './style.css';
import {
    COLS,
    ROWS,
    TILE,
    TurretType, TURRET_TYPES
} from './config';
import {
    buildTurret, canUpgrade,
    createGame,
    moveCost,
    moveTurret,
    sellTurret,
    sellValue,
    startWave,
    Turret,
    update,
    upgradeTurret
} from './game';
import {render, type Tile} from './render';

const canvas = document.querySelector<HTMLCanvasElement>('#game')!;
const hud = document.querySelector<HTMLElement>('#hud')!;
const waveButton = document.querySelector<HTMLButtonElement>('#wave')!;
const restartButton = document.querySelector<HTMLButtonElement>('#restart')!;
const turretButtonBox = document.querySelector<HTMLElement>('#turret-buttons')!;
const turretActions = document.querySelector<HTMLElement>('#turret-actions')!;
const sellButton = document.querySelector<HTMLButtonElement>('#sell-button')!;
const moveButton = document.querySelector<HTMLButtonElement>('#move-button')!;
const upgradeButton = document.querySelector<HTMLButtonElement>('#upgrade-button')!;
const ctx = canvas.getContext('2d')!;


canvas.width = COLS * TILE;
canvas.height = ROWS * TILE;

let state = createGame();
let hover: Tile | undefined;
let selected: TurretType | undefined;
let selectedTurret: Turret | undefined;
let moving = false;

const choices = TURRET_TYPES.map((type, index) => {
    const button = document.createElement('button');
    button.textContent = `${index + 1}. ${type.name}`;
    button.addEventListener('click', () => selectTurret(type));
    turretButtonBox.appendChild(button);
    return {button, type};
});

function selectTurret(type: TurretType | undefined): void {
    selected = type;
    selectedTurret = undefined;
    moving = false;
    for (const choice of choices) {
        choice.button.classList.toggle('selected', choice.type === type);
    }
}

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
    const clickedTurret = state.turrets.find((t) => t.col === col && t.row === row)
    if (moving && selectedTurret) {
        if (moveTurret(state, selectedTurret, col, row)) {
            moving = false;
        }
    } else if (clickedTurret) {
        selectTurret(undefined);
        selectedTurret = clickedTurret;
    } else if (selected) {
        buildTurret(state, col, row, selected);
    } else {
        selectedTurret = undefined;
    }
});
sellButton.addEventListener('click', () => {
    if (selectedTurret) {
        sellTurret(state, selectedTurret);
        selectTurret(undefined)
    } else {
        return;
    }
})
moveButton.addEventListener('click', () => {
    if (selectedTurret) {
        moving = true;
    }
})
upgradeButton.addEventListener('click', () => {
    if (selectedTurret) {
        upgradeTurret(state, selectedTurret);
    }
})
window.addEventListener('keyup', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
        startWave(state)
    }
});
waveButton.addEventListener('click', () => startWave(state));
restartButton.addEventListener('click', () => {
    selectTurret(undefined)
    state = createGame()
});
window.addEventListener('keydown', (e) => {
    const index = Number(e.key) - 1;
    if (choices[index]) {
        selectTurret(TURRET_TYPES[index]);
    }
    if (e.key === 'Escape') {
        selectTurret(undefined);
    }
})

function updateHud(): void {
    const messages = {building: 'Build phase', wave: 'Incoming!', won: 'Outpost saved!', lost: 'Outpost lost'};
    const wave = Math.min(state.wave + 1);
    const building = selected ? ` (${selected.name} ${selected.cost})` : '';
    hud.textContent = `Credits ${state.credits}${building} · Lives ${state.lives} · Wave ${wave} · Enemies left ${Math.max(state.toSpawn, state.enemies.length)} · ${messages[state.status]}`;
    waveButton.disabled = state.status !== 'building';
    turretActions.hidden  = !selectedTurret;
    if (selectedTurret) {
        sellButton.textContent = `Sell ${selectedTurret.type.name} for ${(sellValue(state, selectedTurret))}`;
        const movingTextStart = `Move ${selectedTurret.type.name} for `
        let movingCost = `${moveCost(state, selectedTurret)}`;
        if (moving) {
            movingCost = 'Click an open tile to move';
        } else if (movingCost === '0') {
            movingCost = movingTextStart+'free';
        } else {
            movingCost = `${movingTextStart}${movingCost} Credits`;
        }
        moveButton.textContent = `${movingCost}`
        const nextLevel = selectedTurret.type.upgrade;
        upgradeButton.disabled = !canUpgrade(state, selectedTurret);
        if (!nextLevel) {
            upgradeButton.textContent = 'No Upgrades Available';
        }
        if (nextLevel) {
            upgradeButton.textContent = `Upgrade turret for ${nextLevel.cost}`;
        }
    }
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
    render(ctx, state, selected, selectedTurret, hover);
    updateHud();
    requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
