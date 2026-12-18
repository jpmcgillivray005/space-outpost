# Space Outpost

A top-down tower defense game in TypeScript and HTML Canvas, with no game engine.

## Run it

Needs Node.js 22.12 or newer.

```bash
npm install
```

```bash
npm run dev
```

`npm test` runs the rule tests; `npm run build` type-checks and builds to `dist/`.

## How the code fits together

| File | Job |
| --- | --- |
| `src/config.ts` | Tunable numbers: path, turret, drone, waves |
| `src/path.ts` | Converts "distance travelled" into a position |
| `src/game.ts` | Game state and rules (no DOM, so testable) |
| `src/render.ts` | Draws the state to the canvas |
| `src/main.ts` | Input, HUD and the fixed-timestep loop |

Each frame: input changes the state, `update` advances it, `render` draws it.

