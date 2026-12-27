    import {COLS, ROWS, TILE, TURRET_FAST, TurretType} from './config';
import {calculateBarrelTip, canBuild, type GameState, Turret} from './game';
import {isPathTile, pointAt} from './path';
import fastTurretUrl from './fast_turret.png';

export interface Tile {
    col: number;
    row: number;
}

const fastTurretImage = new Image();
fastTurretImage.src = fastTurretUrl;

export function render(ctx: CanvasRenderingContext2D, state: GameState, selected: TurretType | undefined, selectedTurret: Turret | undefined, hover?: Tile): void {
    // Repaint the whole canvas first, so the 1px gaps between tiles don't keep old drawings.
    ctx.fillStyle = '#0b0e1a';
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

    for (let col = 0; col < COLS; col++) {
        for (let row = 0; row < ROWS; row++) {
            ctx.fillStyle = isPathTile(col, row) ? '#3a3f5c' : '#141a33';
            ctx.fillRect(col * TILE, row * TILE, TILE - 1, TILE - 1);
        }
    }

    if (hover && selected && canBuild(state, hover.col, hover.row, selected)) {
        const x = hover.col * TILE + TILE / 2;
        const y = hover.row * TILE + TILE / 2;
        circle(ctx, x, y, selected.range, 'rgba(90, 200, 255, 0.12)');
        circle(ctx, x, y, 14, 'rgba(90, 200, 255, 0.6)');
    }

    for (const turret of state.turrets) {
        if (turret.type === TURRET_FAST) {
            // ctx.drawImage(fastTurretImage, (turret.x - 20), (turret.y - 20), 40, 40);
            ctx.save();
            ctx.translate(turret.x, turret.y);
            ctx.rotate(turret.angle + Math.PI / 2);
            ctx.drawImage(fastTurretImage, -20, -20, 40, 40);
            ctx.restore()
        } else {
            circle(ctx, turret.x, turret.y, 16, turret.type.color);
        }
        let justFired = turret.cooldown > turret.type.cooldown - 0.04;
        if (justFired && state.status === 'wave') {
            if (turret.type === TURRET_FAST) {
                const tip = calculateBarrelTip(turret, turret.type.barrelCenter[(turret.shotsFired -1) % turret.type.barrelCenter.length]);
                circle(ctx, tip.x, tip.y, 3.5, '#fff2a7');
                circle(ctx, tip.x, tip.y, 3, '#f66767');
            } else {
                circle(ctx, turret.x, turret.y, 7.5, '#fff2a7');
                circle(ctx, turret.x, turret.y, 7, '#f66767');
            }
        }
        circle(ctx, turret.x, turret.y, 6, '#0b0e1a');
    }

    if (selectedTurret) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(selectedTurret.x, selectedTurret.y, 25, 0, Math.PI * 2, );
        ctx.stroke();
        circle(ctx, selectedTurret.x, selectedTurret.y, selectedTurret.type.range, 'rgba(90, 200, 255, 0.12)')
    }

    for (const enemy of state.enemies) {
        const {x, y} = pointAt(enemy.distance);
        circle(ctx, x, y, enemy.type.radius, enemy.type.color);
        ctx.fillStyle = '#6dff9c';
        ctx.fillRect(x - 12, y - 20, 24 * (enemy.hp / enemy.maxHp), 4);
    }

    for (const impact of state.impacts) {
        ctx.globalAlpha = 1 - impact.age / 0.25
        circle(ctx, impact.x, impact.y, impact.radius + impact.age * 30, impact.color);
        ctx.globalAlpha = 1
    }

    for (const shot of state.projectiles) circle(ctx, shot.x, shot.y, 4, shot.type.shotColor);
}

function circle(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    radius: number,
    color: string,
): void {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
}
