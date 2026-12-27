/**
 * True 2:1 Isometric Vector Projection Engine for Jake's NYC Apartment.
 *
 * Coordinate convention:
 * - Canvas viewBox: 0 0 1600 1000
 * - Origin (0, 0, 0): Back center corner on the floor at (800, 380)
 * - +x moves down-right along the back-right wall
 * - +y moves down-left along the back-left wall
 * - +z moves straight up
 */

export const ORIGIN_X = 800;
export const ORIGIN_Y = 380;
export const TILE_X = 52;
export const TILE_Y = 26;
export const TILE_Z = 34;

export const ROOM_SIZE = 11;
export const WALL_HEIGHT = 7.1;

/** Classic 2007 Flash-cartoon deep ink outline (softer & warmer than harsh #000) */
export const INK = "#261E35";

export type Pt2 = { x: number; y: number };

export function iso(x: number, y: number, z = 0): Pt2 {
  return {
    x: Math.round((ORIGIN_X + (x - y) * TILE_X) * 10) / 10,
    y: Math.round((ORIGIN_Y + (x + y) * TILE_Y - z * TILE_Z) * 10) / 10,
  };
}

/** Inverse projection from screen SVG coordinates (sx, sy) onto floor plane z = 0 */
export function screenToFloor(sx: number, sy: number): { x: number; y: number } {
  const dx = (sx - ORIGIN_X) / TILE_X;
  const dy = (sy - ORIGIN_Y) / TILE_Y;
  return {
    x: (dx + dy) / 2,
    y: (dy - dx) / 2,
  };
}

export function pts(points: Pt2[]): string {
  return points.map((p) => `${p.x},${p.y}`).join(" ");
}

export function isoQuad(
  a: [number, number, number],
  b: [number, number, number],
  c: [number, number, number],
  d: [number, number, number]
): string {
  return pts([iso(...a), iso(...b), iso(...c), iso(...d)]);
}

export type BoxFaces = {
  top: string;
  /** Facing down-left (+y direction, visible on right-front side) */
  frontLeft: string;
  /** Facing down-right (+x direction, visible on left-front side) */
  frontRight: string;
};

/**
 * Generates the 3 visible faces of an axis-aligned 3D isometric box
 * spanning [x..x+dx], [y..y+dy], [z..z+dz].
 */
export function isoBoxFaces(
  x: number,
  y: number,
  z: number,
  dx: number,
  dy: number,
  dz: number
): BoxFaces {
  const x2 = x + dx;
  const y2 = y + dy;
  const z2 = z + dz;
  return {
    top: isoQuad([x, y, z2], [x2, y, z2], [x2, y2, z2], [x, y2, z2]),
    // Face at y = y2 (facing down-left)
    frontLeft: isoQuad([x, y2, z2], [x2, y2, z2], [x2, y2, z], [x, y2, z]),
    // Face at x = x2 (facing down-right)
    frontRight: isoQuad([x2, y, z2], [x2, y2, z2], [x2, y2, z], [x2, y, z]),
  };
}
