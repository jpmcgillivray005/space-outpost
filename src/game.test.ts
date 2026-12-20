import { describe, expect, it } from 'vitest';
import {START_CREDITS, START_LIVES, TURRET, waveFor} from './config';
import { buildTurret, createGame, startWave, update, type GameState } from './game';

function runWave(state: GameState): void {
  startWave(state);
  for (let i = 0; i < 10_000 && state.status === 'wave'; i++) update(state, 1 / 60);
}

describe('building', () => {
  it('charges for a turret', () => {
    const state = createGame();
    expect(buildTurret(state, 0, 0, TURRET)).toBe(true);
    expect(state.credits).toBe(START_CREDITS - TURRET.cost);
  });

  it('rejects path tiles and occupied tiles', () => {
    const state = createGame();
    expect(buildTurret(state, 0, 2, TURRET)).toBe(false);
    buildTurret(state, 0, 0, TURRET);
    expect(buildTurret(state, 0, 0, TURRET)).toBe(false);
  });
});

describe('waves', () => {
  it('loses one life per escaped drone', () => {
    const state = createGame();
    runWave(state);
    expect(state.lives).toBe(START_LIVES - waveFor(0).count);
    expect(state.status).toBe('building');
  });

  it('pays credits when turrets destroy drones', () => {
    const state = createGame();
    buildTurret(state, 3, 3, TURRET);
    buildTurret(state, 5, 6, TURRET);
    runWave(state);
    expect(state.credits).toBeGreaterThan(0);
  });
});
