import { TILE, WAYPOINTS } from './config';

export interface Point {
  x: number;
  y: number;
}

const center = ([col, row]: [number, number]): Point => ({
  x: col * TILE + TILE / 2,
  y: row * TILE + TILE / 2,
});

const points = WAYPOINTS.map(center);

export const PATH_LENGTH = points
  .slice(1)
  .reduce((sum, p, i) => sum + Math.hypot(p.x - points[i].x, p.y - points[i].y), 0);

/** Position after travelling `distance` pixels along the path. */
export function pointAt(distance: number): Point {
  let left = Math.max(0, distance);
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    const length = Math.hypot(b.x - a.x, b.y - a.y);
    if (left <= length) {
      const t = left / length;
      return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
    }
    left -= length;
  }
  return points[points.length - 1];
}

export function isPathTile(col: number, row: number): boolean {
  return WAYPOINTS.slice(1).some(([bCol, bRow], i) => {
    const [aCol, aRow] = WAYPOINTS[i];
    return (
      col >= Math.min(aCol, bCol) &&
      col <= Math.max(aCol, bCol) &&
      row >= Math.min(aRow, bRow) &&
      row <= Math.max(aRow, bRow)
    );
  });
}
