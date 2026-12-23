// Applies queued taps, then redraws the images and the README.
//   node kolam/play.mjs                      redraw only
//   node kolam/play.mjs issues.json out.json apply [{number,title,author:{login}}]
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { LETTERS, board, choice, deal, finished, tap, tapsToFinish, threads } from './kolam.mjs';

const ROOT = new URL('../', import.meta.url);
const at = (path) => new URL(path, ROOT);
const REPO = 'Thirumurugan-12/Thirumurugan-12';
const GALLERY_SIZE = 6;
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

export function applyIssues(game, issues) {
  const replies = [];
  for (const issue of [...issues].sort((a, b) => a.number - b.number)) {
    const move = /^kolam: ([A-I])$/.exec(issue.title.trim());
    const login = issue.author?.login ?? '';
    if (!move || !/^[A-Za-z0-9_-]{1,40}$/.test(login)) continue;
    const before = threads(game.state);
    game.state = tap(game.state, LETTERS.indexOf(move[1]));
    game.taps += 1;
    game.last = { login, letter: move[1] };
    const after = threads(game.state);
    let body = `You tapped ${move[1]}. The kolam went from ${plural(before, 'thread')} to ${after}.`;
    if (after === 1) {
      game.finished.unshift({ id: game.finishedCount + 1, state: game.state, login });
      game.finishedCount += 1;
      game.state = deal();
      body = `You tapped ${move[1]} and closed the last gap: one unbroken thread. This kolam is now on the profile with your name on it, and a new one has been started.`;
    } else {
      body += ` It can be finished in ${plural(tapsToFinish(game.state), 'tap')}.`;
    }
    replies.push({ number: issue.number, body: `${body}\n\nhttps://github.com/Thirumurugan-12` });
  }
  return replies;
}

export function section(game) {
  const v = game.taps;
  const n = threads(game.state);
  const link = (l) => `https://github.com/${REPO}/issues/new?title=${encodeURIComponent(`kolam: ${l}`)}&body=${encodeURIComponent('Press "Create" to make this tap. The kolam redraws in about a minute.')}`;
  const tile = (l) => `<a href="${link(l)}"><img src="kolam/img/tap-${l}.svg?v=${v}" width="30%" alt="Tap ${l}"></a>`;
  const rows = [0, 3, 6].map((i) => [...LETTERS.slice(i, i + 3)].map(tile).join('\n')).join('\n<br>\n');
  const last = game.last ? ` Last tap: ${game.last.letter}, by <a href="https://github.com/${game.last.login}">${game.last.login}</a>.` : '';
  const gallery = game.finished.length
    ? `<p align="center">\n${game.finished.map((k) => `<a href="https://github.com/${k.login}"><img src="kolam/img/finished-${k.id}.svg" width="30%" alt="Kolam finished by ${k.login}"></a>`).join('\n')}\n</p>`
    : 'Nobody has finished one yet. The first will be kept here, signed with your username.';
  return `<picture>
<source media="(max-width: 600px)" srcset="kolam/img/board-narrow.svg?v=${v}">
<img src="kolam/img/board.svg?v=${v}" width="100%" alt="Thirumurugan. A kolam drawn with ${plural(n, 'thread')} around 25 dots.">
</picture>

**This kolam is shared by everyone who visits.** Every closed loop is its own thread. The goal is to join them all into one unbroken line, and right now that takes **${plural(tapsToFinish(game.state), 'tap')}**.${last}

<details>
<summary><b>Make a tap</b></summary>
<br>

Each picture shows what the kolam becomes if you pick it. The shaded spots are the gaps that change. Pick one, then press Create on the issue that opens.

<p align="center">
${rows}
</p>

</details>

<details>
<summary><b>Finished kolams (${game.finishedCount})</b></summary>
<br>

${gallery}

</details>`;
}

export function render(game) {
  const put = (name, data) => writeFileSync(at(`kolam/img/${name}.svg`), data);
  put('board', board(game.state));
  put('board-narrow', board(game.state, true));
  [...LETTERS].forEach((l, i) => put(`tap-${l}`, choice(game.state, i)));
  for (const old of game.finished.splice(GALLERY_SIZE)) rmSync(at(`kolam/img/finished-${old.id}.svg`), { force: true });
  for (const k of game.finished) put(`finished-${k.id}`, finished(k.state, k.login));
  const readme = readFileSync(at('README.md'), 'utf8');
  const [open, close] = ['<!-- kolam:start -->', '<!-- kolam:end -->'];
  const [a, b] = [readme.indexOf(open), readme.indexOf(close)];
  if (a < 0 || b < a) throw new Error('README.md has lost its kolam markers');
  writeFileSync(at('README.md'), `${readme.slice(0, a + open.length)}\n${section(game)}\n${readme.slice(b)}`);
  writeFileSync(at('kolam/state.json'), `${JSON.stringify(game, null, 1)}\n`);
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  const game = JSON.parse(readFileSync(at('kolam/state.json'), 'utf8'));
  const [, , input, output] = process.argv;
  const replies = input ? applyIssues(game, JSON.parse(readFileSync(input, 'utf8'))) : [];
  render(game);
  if (output) writeFileSync(output, JSON.stringify(replies));
}
