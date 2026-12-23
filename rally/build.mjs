// Draws the night stage and writes its pages. Run: node rally/build.mjs
import { writeFileSync } from 'node:fs';
import { text } from '../kolam/kolam.mjs';

const C = { night: '#0b2a23', far: '#103a30', mid: '#0a4a39', ground: '#06201a', road: '#c9b48c', edge: '#8d7a56', green: '#78faae', deep: '#0e6b4c', white: '#f4f7f3', dark: '#10191a', lamp: '#fff3c4' };
const f = (n) => +n.toFixed(1);
const save = (name, data) => writeFileSync(new URL(name, import.meta.url), data);

// ------------------------------------------------------------- the car
const wheel = (x) => `<g transform="translate(${x} -36)"><circle r="36" fill="${C.dark}"/><g class="w"><circle r="24" fill="${C.white}"/>${[0, 72, 144, 216, 288].map((a) => `<path transform="rotate(${a})" d="M-4 -7L-9 -21A23 23 0 0 1 9 -21L4 -7Z" fill="${C.dark}"/>`).join('')}<circle r="4" fill="${C.deep}"/></g></g>`;
const BODY = 'M10 -34L4 -60Q2 -84 12 -98L42 -146Q46 -153 58 -154Q120 -162 186 -154Q200 -152 212 -144L282 -104L396 -88Q430 -82 440 -66Q448 -52 447 -28L402 -26A44 44 0 0 0 314 -26L119 -26A44 44 0 0 0 31 -26Z';
const car = `<g class="b">
<path d="M14 -150L-4 -168L52 -166L60 -152Z" fill="${C.deep}"/><path d="M-10 -174L48 -171L46 -164L-10 -166Z" fill="${C.dark}"/>
<clipPath id="body"><path d="${BODY}"/></clipPath><path d="${BODY}" fill="${C.white}"/>
<g clip-path="url(#body)"><path d="M-10 -20L-10 -74L150 -62L300 -20Z" fill="${C.deep}"/><path d="M-10 -74L150 -62L300 -20L330 -20L166 -72L-10 -88Z" fill="${C.green}"/><path d="M300 -112L450 -92L450 -76L330 -92Z" fill="${C.green}"/></g>
<path d="M36 -104L58 -140Q61 -144 68 -145L118 -147L118 -103ZM126 -103L126 -147L180 -145Q190 -144 198 -139L254 -104Z" fill="#17302d"/>
<path d="M132 -139L160 -141L146 -108L132 -108Z" fill="#2c4d48"/>
<path d="M122 -103L122 -34M256 -102L262 -70L250 -34" fill="none" stroke="#9fb0a8" stroke-width="2"/>
<rect x="212" y="-90" width="24" height="5" rx="2" fill="${C.dark}"/><path d="M246 -106L250 -118L266 -116L268 -104Z" fill="${C.dark}"/>
<path d="M120 -160L148 -168L156 -157Z" fill="${C.dark}"/>
<rect x="150" y="-96" width="46" height="40" rx="3" fill="${C.white}" stroke="${C.dark}" stroke-width="2"/>${text('12', 173, -66, 32, C.dark, 'middle')}
<path d="M396 -80L428 -74L438 -62L406 -66Z" fill="${C.lamp}"/><path d="M5 -88L16 -90L18 -72L4 -70Z" fill="#e2483d"/>
<path d="M386 -90L388 -110L412 -108L414 -85Z" fill="${C.dark}"/><ellipse cx="412" cy="-98" rx="5" ry="10" fill="${C.lamp}"/>
<path d="M402 -26L404 -40L446 -42L450 -24Z" fill="${C.dark}"/><path d="M426 -60L441 -62L446 -49L430 -48Z" fill="${C.dark}"/>
<path d="M22 -30L20 -8L28 -8L31 -30Z" fill="${C.green}"/><path d="M119 -30L314 -30L314 -22L119 -22Z" fill="${C.dark}"/></g>
${wheel(75)}${wheel(358)}`;

const pine = (x, y, h, fill) => `<path fill="${fill}" d="M${x} ${y - h}l${f(h * 0.17)} ${f(h * 0.4)}h${f(-h * 0.07)}l${f(h * 0.14)} ${f(h * 0.3)}h${f(-h * 0.08)}l${f(h * 0.13)} ${f(h * 0.3)}h${f(-h * 0.58)}l${f(h * 0.13)} ${f(-h * 0.3)}h${f(-h * 0.08)}l${f(h * 0.14)} ${f(-h * 0.3)}h${f(-h * 0.07)}z"/>`;
let seed = 7;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function forest(y, step, min, max, fill) {
  let one = '';
  for (let x = step / 2; x < 1000; x += step) one += pine(f(x + (rand() - 0.5) * step * 0.4), y, f(min + rand() * (max - min)), fill);
  return `${one}<g transform="translate(1000 0)">${one}</g>`;
}
const stones = Array.from({ length: 14 }, (_, i) => `<ellipse cx="${f(i * 71 + rand() * 40)}" cy="${f(352 + rand() * 38)}" rx="${f(5 + rand() * 9)}" ry="2.5"/>`).join('');

function hero(w, h, words, carX, scale) {
  const dust = [0, 1, 2, 3, 4].map((i) => `<circle class="d" style="animation-delay:${f(-i * 0.24)}s" cx="${carX + 12}" cy="332" r="17"/>`).join('');
  const dy = h - 420;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img"><title>A Fabia-style rally car on a night stage. Click to co-drive.</title><style>
.s1{animation:s 26s linear infinite}.s2{animation:s 9s linear infinite}.s3{animation:s 2.2s linear infinite}@keyframes s{to{transform:translateX(-1000px)}}
.w{animation:w .42s linear infinite}@keyframes w{to{transform:rotate(360deg)}}.b{animation:b .5s ease-in-out infinite alternate}@keyframes b{from{transform:translateY(1.5px) rotate(.25deg)}to{transform:translateY(-2.5px) rotate(-.35deg)}}
.d{animation:d 1.2s ease-out infinite;transform-box:fill-box;transform-origin:center}@keyframes d{from{transform:scale(.4);opacity:.55}to{transform:translate(-150px,-34px) scale(2.4);opacity:0}}
@media(prefers-reduced-motion:reduce){*{animation:none!important}.d{opacity:.15}}</style>
<clipPath id="card"><rect width="${w}" height="${h}" rx="14"/></clipPath><g clip-path="url(#card)"><rect width="${w}" height="${h}" fill="${C.night}"/>
${words}<g transform="translate(0 ${dy})"><g class="s1">${forest(318, 62, 70, 125, C.far)}</g><g class="s2">${forest(330, 118, 95, 175, C.mid)}</g>
<rect y="326" width="${w}" height="100" fill="${C.edge}"/><rect y="338" width="${w}" height="62" fill="${C.road}"/><rect y="400" width="${w}" height="30" fill="${C.ground}"/>
<g class="s3" fill="${C.edge}">${stones}<g transform="translate(1000 0)">${stones}</g></g>
<g fill="${C.road}">${dust}</g>
<path d="M${carX + 432 * scale} ${364 - 72 * scale}L${w + 40} 236V372L${carX + 432 * scale} ${364 - 60 * scale}Z" fill="${C.lamp}" opacity=".22"/>
<ellipse cx="${carX + 220 * scale}" cy="366" rx="${230 * scale}" ry="9" fill="${C.dark}" opacity=".45"/><g transform="translate(${carX} 366) scale(${scale})">${car}</g></g></g></svg>\n`;
}
save('img/stage.svg', hero(1000, 420, text('You call the corners', 48, 92, 56, C.white) + text('Five pacenotes, one clean run', 50, 138, 30, C.green), 190, 1));
save('img/stage-narrow.svg', hero(600, 470, text('You call the corners', 300, 92, 58, C.white, 'middle') + text('Five pacenotes, one clean run', 300, 146, 36, C.green, 'middle'), 66, 0.98));

// ------------------------------------------------------------- the roads
// Pacenotes grade corners from 1 (tightest) to 6 (nearly straight).
const RADIUS = { 1: 14, 2: 22, 3: 36, 4: 54, 5: 82, 6: 120 };
const L = (grade, deg = 80) => ['L', RADIUS[grade], deg];
const Rt = (grade, deg = 80) => ['R', RADIUS[grade], deg];
const go = (length) => ['S', length];

export function points(parts) {
  let [x, y, heading] = [0, 0, -90];
  const out = [[x, y]];
  const step = (length) => { x += length * Math.cos(heading * Math.PI / 180); y += length * Math.sin(heading * Math.PI / 180); out.push([x, y]); };
  for (const [kind, size, deg] of [go(48), ...parts, go(38)]) {
    if (kind === 'S') { step(size); continue; }
    const n = Math.ceil(deg / 5);
    for (let i = 0; i < n; i++) {
      const turn = (kind === 'L' ? -1 : 1) * deg / n;
      heading += turn / 2; step(2 * size * Math.sin(deg / n / 2 * Math.PI / 180)); heading += turn / 2;
    }
  }
  return out;
}

function road(parts, letter) {
  const pts = points(parts);
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const k = Math.min(1.25, 172 / (x1 - x0), 172 / (y1 - y0));
  const at = ([x, y]) => [f(120 + (x - (x0 + x1) / 2) * k), f(120 + (y - (y0 + y1) / 2) * k)];
  const line = pts.map(at);
  const d = `M${line.map((p) => p.join(' ')).join('L')}`;
  const [cx, cy] = line[0];
  const [ex, ey] = line.at(-1);
  const [px, py] = line.at(-2);
  const angle = f(Math.atan2(ey - py, ex - px) * 180 / Math.PI);
  let trees = '';
  for (let i = 0; i < 90; i++) {
    const [tx, ty] = [f(12 + rand() * 216), f(28 + rand() * 204)];
    const clear = line.every(([a, b], j) => { const [c, e] = line[j + 1] ?? [a, b]; return [0, 0.33, 0.66].every((t) => Math.hypot(a + (c - a) * t - tx, b + (e - b) * t - ty + 8) > 28); });
    if (clear && !(tx < 58 && ty < 66)) trees += pine(tx, ty, 21, C.deep);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="240" height="240" role="img"><title>Road ${letter}</title><rect width="240" height="240" rx="14" fill="${C.night}"/>${trees}
<g fill="none" stroke-linejoin="round"><path d="${d}" stroke="${C.edge}" stroke-width="21"/><path d="${d}" stroke="${C.road}" stroke-width="16"/></g>
<path transform="translate(${ex} ${ey}) rotate(${angle})" d="M-6 -15L13 0L-6 15Z" fill="${C.green}"/>
<g transform="translate(${cx} ${cy - 8})"><rect x="-7" y="-13" width="14" height="26" rx="4" fill="${C.white}" stroke="${C.dark}"/><rect x="-5" y="-6" width="10" height="5" fill="${C.dark}"/><rect x="-5" y="4" width="10" height="4" fill="${C.deep}"/></g>
${text(letter, 16, 42, 34, C.green)}</svg>\n`;
}

const hairpin = (side) => [[side, 15, 175], go(26)];
export const STAGE = [
  { note: 'Left 5', hint: 'A fast bend to the left.', answer: 1, roads: [[Rt(5)], [L(5)], [L(1)]] },
  { note: 'Hairpin right', hint: 'The road doubles back on itself.', answer: 2, roads: [[Rt(3)], hairpin('L'), hairpin('R')] },
  { note: 'Right 5 tightens 2', hint: 'It starts wide and closes in on you.', answer: 0, roads: [[Rt(5, 48), Rt(2, 80)], [Rt(2, 80), Rt(5, 48)], [L(5, 48), L(2, 80)]] },
  { note: 'Left 4 into right 2', hint: '"Into" means there is no straight between them.', answer: 1, roads: [[L(2), Rt(4)], [L(4), Rt(2)], [Rt(4), L(2)]] },
  { note: 'Right 3, 60, left 1', hint: 'A bare number between corners is a straight, in metres.', answer: 2, roads: [[Rt(3), L(1)], [Rt(1), go(60), L(3)], [Rt(3), go(60), L(1)]] },
];

STAGE.forEach(({ note, hint, answer, roads }, i) => {
  const n = i + 1;
  roads.forEach((r, j) => save(`img/${n}${'ABC'[j]}.svg`, road(r, 'ABC'[j])));
  const next = n === STAGE.length ? 'finish.md' : `corner-${n + 1}.md`;
  const pick = (j) => `<a href="${j === answer ? next : `off-${n}.md`}"><img src="img/${n}${'ABC'[j]}.svg" width="32%" alt="Road ${'ABC'[j]}"></a>`;
  const intro = n === 1 ? 'You are the co-driver. Read each note, then click the road it describes. You start at the white car and leave by the green arrow. Corners are graded from **1**, the tightest, to **6**, nearly straight.\n\n' : '';
  save(`corner-${n}.md`, `### Corner ${n} of ${STAGE.length}\n\n${intro}# "${note}"\n\n${hint}\n\n<p align="center">\n${[0, 1, 2].map(pick).join('\n')}\n</p>\n\n[Leave the stage](https://github.com/Thirumurugan-12)\n`);
  save(`off-${n}.md`, `# Off the road\n\nThe note was **"${note}"**. ${hint} That wasn't the road you picked.\n\nThe spectators have pushed you back on.\n\n**[Take corner ${n} again](corner-${n}.md)** · [Leave the stage](https://github.com/Thirumurugan-12)\n`);
});
save('finish.md', `# Stage finished\n\n<img src="img/stage.svg" width="100%" alt="The rally car driving through the forest at night">\n\nFive notes, five corners. The driver would have you back.\n\n**[Run it again](corner-1.md)** · [Back to the profile](https://github.com/Thirumurugan-12)\n\nThis is a fan project and isn't connected to Škoda.\n`);
