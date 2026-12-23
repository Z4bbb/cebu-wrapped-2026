/**
 * One pickleball court, in feet, for every drawing of one: 20 by 44, a 7-foot kitchen on each side of the net, and a centre line in each
 * half that runs from the kitchen to the baseline and never crosses the net. The net is 22 wide, 36 inches high at the posts and 34 in the
 * middle. No drawing sets a line of its own, so none can disagree.
 */
const [SIDE, KITCHEN, BASE, POST] = [10, 7, 22, 11];
type Point = [across: number, along: number, up?: number];
const LINES: Point[][] = [
  [[-SIDE, -BASE], [SIDE, -BASE], [SIDE, BASE], [-SIDE, BASE], [-SIDE, -BASE]],
  [[-SIDE, -KITCHEN], [SIDE, -KITCHEN]], [[-SIDE, KITCHEN], [SIDE, KITCHEN]],
  [[0, -BASE], [0, -KITCHEN]], [[0, KITCHEN], [0, BASE]],
];
const many = <T,>(n: number, make: (i: number) => T) => Array.from({ length: n }, (_, i) => make(i));

/** From above, lying on its side: 44 wide and 20 high, one unit a foot. */
export const PLAN = {
  lines: LINES.map((l) => 'M' + l.map(([x, y]) => `${y + BASE},${x + SIDE}`).join('L')).join(''),
  net: `M${BASE},${SIDE - POST}V${SIDE + POST}`,
  floor: { x: 0, y: 0, width: 2 * BASE, height: 2 * SIDE },
  kitchen: { x: BASE - KITCHEN, y: 0, width: 2 * KITCHEN, height: 2 * SIDE },
};
/** Where each of the four service boxes is, as shares of the court. */
export const BOX = { width: (BASE - KITCHEN) / (2 * BASE), height: 0.5 };

/** Through one camera, from behind a baseline. */
const [FAR, HIGH, ZOOM] = [70, 40, 2112];
const see = ([x, y, z = 0]: Point) => { const d = y + FAR; return `${(500 + (ZOOM * x) / d).toFixed(1)},${((ZOOM * (HIGH - z)) / d - 900).toFixed(1)}`; };
const line = (...p: Point[]) => 'M' + p.map(see).join('L');
/** Height of the net at a distance from the middle. */
const top = (x: number) => 34 / 12 + (Math.abs(x) / POST) * (2 / 12);
const patch = (y: number) => line([-SIDE, -y], [SIDE, -y], [SIDE, y], [-SIDE, y]) + 'Z';
export const COURT = {
  floor: patch(BASE),
  kitchen: patch(KITCHEN),
  lines: LINES.map((l) => line(...l)).join(''),
  net: line([-POST, 0, 0.1], [-POST, 0, 3], [0, 0, top(0)], [POST, 0, 3], [POST, 0, 0.1]) + 'Z',
  mesh: many(43, (i) => line([-10.5 + i / 2, 0, 0.1], [-10.5 + i / 2, 0, top(-10.5 + i / 2)])).join('') + many(5, (i) => { const k = (i + 1) / 6; return line([-POST, 0, 3 * k], [0, 0, top(0) * k], [POST, 0, 3 * k]); }).join(''),
  tape: line([-POST, 0, 3], [0, 0, top(0)], [POST, 0, 3]),
  posts: line([-POST, 0, 0], [-POST, 0, 3.1]) + line([POST, 0, 0], [POST, 0, 3.1]),
};
