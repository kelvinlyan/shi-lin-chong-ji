import { Vec2 } from 'cc';

export interface HexCoord {
  c: number;
  r: number;
}

export const HEX_SIZE = 28;

export function hexNeighbors(c: number, r: number): HexCoord[] {
  const even = r % 2 === 0;
  const dirs = even
    ? [[1, 0], [1, -1], [0, -1], [-1, -1], [-1, 0], [0, 1]]
    : [[1, 0], [0, -1], [-1, 0], [-1, 1], [0, 1], [1, 1]];
  return dirs.map(d => ({ c: c + d[0], r: r + d[1] }));
}

export function hexDistance(a: HexCoord, b: HexCoord): number {
  const ax = a.c - Math.floor((a.r + 1) / 2);
  const az = a.r;
  const ay = -ax - az;
  const bx = b.c - Math.floor((b.r + 1) / 2);
  const bz = b.r;
  const by = -bx - bz;
  return (Math.abs(ax - bx) + Math.abs(ay - by) + Math.abs(az - bz)) / 2;
}

export function hexToPixel(c: number, r: number, size: number, origin: Vec2): Vec2 {
  const xOffset = (r % 2 === 0 ? 0 : size * 1.732 / 2);
  const x = origin.x + c * size * 1.732 + xOffset;
  const y = origin.y + r * size * 1.5;
  return new Vec2(x, y);
}

export function hexCorners(size: number): Vec2[] {
  const corners: Vec2[] = [];
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 180) * (60 * i);
    corners.push(new Vec2(size * Math.cos(angle), size * Math.sin(angle)));
  }
  return corners;
}
