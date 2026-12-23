// A sikku kolam on a 1-3-5-7-5-3-1 diamond of dots.
//
// Between every two neighbouring dots the thread does one of three things:
//   0 cross  the strands cross over each other
//   1 split  the strands turn back, keeping the dots apart
//   2 join   the strands turn along, wrapping both dots together
// The 36 gaps are grouped by quarter turn into 9 points, A to I, so any
// pattern stays symmetrical. Coordinates are half the dot spacing.
import { readFileSync } from 'node:fs';

const R = 3;
const glyphs = JSON.parse(readFileSync(new URL('./glyphs.json', import.meta.url)));
const isDot = (x, y) => Math.abs(x) + Math.abs(y) <= R;
const key = (x, y) => `${x},${y}`;

export const LETTERS = 'ABCDEFGHI';
export const DOTS = [];
const gapGroup = new Map();
export const GROUPS = [];

for (let x = -R; x <= R; x++) for (let y = -R; y <= R; y++) if (isDot(x, y)) DOTS.push([2 * x, 2 * y]);
for (const [x, y] of DOTS) {
  for (const [dx, dy] of [[1, 0], [0, 1]]) {
    if (!isDot(x / 2 + dx, y / 2 + dy) || gapGroup.has(key(x + dx, y + dy))) continue;
    let [a, b] = [x + dx, y + dy];
    const members = [];
    for (let i = 0; i < 4; i++) {
      gapGroup.set(key(a, b), GROUPS.length);
      members.push([a, b]);
      [a, b] = [-b, a];
    }
    GROUPS.push(members);
  }
}

/** Follow every thread. Returns one list of {x, y, tx, ty} per closed loop. */
export function trace(state) {
  const seen = new Set();
  const loops = [];
  for (const [cx, cy] of DOTS) {
    for (const [ox, oy, sx, sy] of [[1, 0, -1, 1], [0, 1, -1, -1], [-1, 0, 1, -1], [0, -1, 1, 1]]) {
      let [x, y, dx, dy] = [cx + ox, cy + oy, sx, sy];
      if (seen.has(`${x},${y},${dx},${dy}`)) continue;
      const loop = [];
      while (!seen.has(`${x},${y},${dx},${dy}`)) {
        seen.add(`${x},${y},${dx},${dy}`);
        x += dx; y += dy;
        seen.add(`${x},${y},${-dx},${-dy}`);
        const group = gapGroup.get(key(x, y));
        const mode = group === undefined ? 1 : state[group];
        if (mode === 0) {
          loop.push({ x, y, tx: dx * Math.SQRT1_2, ty: dy * Math.SQRT1_2 });
        } else {
          const dotsSideBySide = x % 2 !== 0;
          if (dotsSideBySide === (mode === 1)) { loop.push({ x, y, tx: 0, ty: dy }); dx = -dx; }
          else { loop.push({ x, y, tx: dx, ty: 0 }); dy = -dy; }
        }
      }
      loops.push(loop);
    }
  }
  return loops.sort((a, b) => b.length - a.length);
}

export const threads = (state) => trace(state).length;
export const tap = (state, i) => state.map((s, j) => (j === i ? (s + 1) % 3 : s));

const N = 3 ** 9;
const decode = (n) => Array.from({ length: 9 }, (_, i) => Math.floor(n / 3 ** i) % 3);
const encode = (s) => s.reduce((n, v, i) => n + v * 3 ** i, 0);
let distances;

/** Fewest taps from this pattern to a single unbroken thread. */
export function tapsToFinish(state) {
  if (!distances) {
    distances = new Int8Array(N).fill(-1);
    let frontier = [];
    for (let n = 0; n < N; n++) if (threads(decode(n)) === 1) { distances[n] = 0; frontier.push(n); }
    while (frontier.length) {
      const next = [];
      for (const n of frontier) {
        const s = decode(n);
        for (let i = 0; i < 9; i++) {
          const before = encode(s.map((v, j) => (j === i ? (v + 2) % 3 : v)));
          if (distances[before] < 0) { distances[before] = distances[n] + 1; next.push(before); }
        }
      }
      frontier = next;
    }
  }
  return distances[encode(state)];
}

/** A fresh pattern that takes at least three taps to finish. */
export function deal(random = Math.random) {
  tapsToFinish(Array(9).fill(0));
  const hard = [];
  for (let n = 0; n < N; n++) if (distances[n] >= 3) hard.push(n);
  return decode(hard[Math.floor(random() * hard.length)]);
}

// ---------------------------------------------------------------- drawing

const FLOOR = '#7f2b1d';
const FLOUR = '#fbf3e6';
const TURMERIC = '#f4b942';
const POWDERS = [FLOUR, TURMERIC, '#f59a9a', '#8fd0b5', '#a9c4f2'];
const f = (n) => +n.toFixed(1);

function loopPath(loop, u) {
  const k = 0.5523;
  let d = `M${f(loop[0].x * u)} ${f(loop[0].y * u)}`;
  loop.forEach((p, i) => {
    const q = loop[(i + 1) % loop.length];
    d += `C${[p.x + p.tx * k, p.y + p.ty * k, q.x - q.tx * k, q.y - q.ty * k, q.x, q.y].map((v) => f(v * u)).join(' ')}`;
  });
  return d + 'Z';
}

export function text(str, x, y, size, fill, anchor = 'start') {
  const chars = [...str].map((c) => glyphs[c] ?? glyphs['-']);
  const width = chars.reduce((w, g) => w + g[0], 0) * (size / 1000);
  let pen = 0;
  const body = chars.map(([w, d]) => { const s = d ? `<path transform="translate(${pen})" d="${d}"/>` : ''; pen += w; return s; }).join('');
  const left = anchor === 'middle' ? x - width / 2 : x;
  return `<g fill="${fill}" transform="translate(${f(left)} ${y}) scale(${size / 1000})">${body}</g>`;
}

function drawing(state, { cx, cy, u, stroke, dot, animate = false, marks = [] }) {
  const loops = trace(state);
  const lines = loops.map((loop, i) =>
    `<path${animate ? ` class="t" pathLength="1" style="animation-delay:${f(Math.min(i * 0.12, 1.5))}s"` : ''} stroke="${POWDERS[i % POWDERS.length]}" d="${loopPath(loop, u)}"/>`).join('');
  const dots = DOTS.map(([x, y]) => `<circle cx="${f(x * u)}" cy="${f(y * u)}" r="${dot}"/>`).join('');
  const rings = marks.map(([x, y]) => `<circle cx="${f(x * u)}" cy="${f(y * u)}" r="${f(u * 0.62)}"/>`).join('');
  return `<g transform="translate(${cx} ${cy})">${rings && `<g fill="#b4523c">${rings}</g>`}<g fill="${FLOUR}">${dots}</g><g fill="none" stroke-width="${stroke}" stroke-linejoin="round">${lines}</g></g>`;
}

const STYLE = '<style>.t{stroke-dasharray:1;animation:d 3.2s cubic-bezier(.45,.05,.25,1) both}@keyframes d{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}@media(prefers-reduced-motion:reduce){.t{animation:none;stroke-dasharray:none}}</style>';
const svg = (w, h, title, body, radius = 0) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img"><title>${title}</title><rect width="${w}" height="${h}" rx="${radius}" fill="${FLOOR}"/>${body}</svg>\n`;

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

export function board(state, narrow = false) {
  const n = threads(state);
  const count = plural(n, 'thread');
  const title = `Kolam with ${count}, drawn around 25 dots`;
  if (narrow) {
    return svg(600, 800, title, STYLE
      + text('Thirumurugan', 300, 104, 82, FLOUR, 'middle')
      + drawing(state, { cx: 300, cy: 420, u: 37, stroke: 5.5, dot: 5, animate: true })
      + text(count, 300, 760, 40, TURMERIC, 'middle'), 20);
  }
  return svg(1000, 540, title, STYLE
    + text('Thirumurugan', 52, 266, 64, FLOUR)
    + text(count, 53, 326, 34, TURMERIC)
    + drawing(state, { cx: 746, cy: 270, u: 32, stroke: 4.4, dot: 4.4, animate: true }), 14);
}

export const choice = (state, i) => svg(240, 240, `Kolam after tapping ${LETTERS[i]}`,
  drawing(tap(state, i), { cx: 120, cy: 120, u: 15.6, stroke: 2.8, dot: 2.4, marks: GROUPS[i] })
  + text(LETTERS[i], 16, 42, 36, TURMERIC), 14);

export function finished(state, login) {
  const size = Math.min(24, 380 / login.length);
  return svg(240, 280, `Finished kolam, signed ${login}`,
    drawing(state, { cx: 120, cy: 118, u: 15.6, stroke: 2.8, dot: 2.4 })
    + text(login, 120, 262, size, TURMERIC, 'middle'), 14);
}
