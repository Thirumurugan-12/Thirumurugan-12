import test from 'node:test';
import assert from 'node:assert/strict';
import { DOTS, GROUPS, deal, tap, tapsToFinish, threads } from './kolam.mjs';
import { applyIssues, section } from './play.mjs';

const fresh = () => ({ state: Array(9).fill(1), taps: 0, last: null, finishedCount: 0, finished: [] });
const issue = (number, title, login = 'visitor') => ({ number, title, author: { login } });

test('25 dots, and 36 gaps in 9 groups of 4', () => {
  assert.equal(DOTS.length, 25);
  assert.equal(new Set(GROUPS.flat().map(String)).size, 36);
  assert.ok(GROUPS.length === 9 && GROUPS.every((g) => g.length === 4));
});
test('all split gives one ring per dot', () => assert.equal(threads(Array(9).fill(1)), 25));
test('three taps on a point bring it back', () => {
  const s = deal();
  assert.deepEqual(tap(tap(tap(s, 4), 4), 4), s);
});
test('every pattern can be finished, and the hint is right', () => {
  for (let i = 0; i < 200; i++) {
    let s = deal();
    let left = tapsToFinish(s);
    assert.ok(left >= 3);
    while (left > 0) {
      s = [...Array(9).keys()].map((j) => tap(s, j)).find((t) => tapsToFinish(t) === left - 1);
      left -= 1;
    }
    assert.equal(threads(s), 1);
  }
});
test('issues apply oldest first and anything malformed is ignored', () => {
  const g = fresh();
  const r = applyIssues(g, [issue(3, 'kolam: B', 'b'), issue(1, 'kolam: A', 'a'), issue(2, 'kolam: Z'), issue(4, 'hello'), issue(5, 'kolam: C', '"><script>')]);
  assert.deepEqual(r.map((x) => x.number), [1, 3]);
  assert.equal(g.last.login, 'b');
  assert.ok(!section(g).includes('script'));
});
test('finishing signs the kolam and starts another', () => {
  const g = fresh();
  g.state = deal();
  let n = 0;
  while (g.finishedCount === 0) {
    const left = tapsToFinish(g.state);
    const j = [...Array(9).keys()].find((i) => tapsToFinish(tap(g.state, i)) === left - 1);
    applyIssues(g, [issue(++n, `kolam: ${'ABCDEFGHI'[j]}`, 'winner')]);
  }
  assert.equal(threads(g.finished[0].state), 1);
  assert.equal(g.finished[0].login, 'winner');
  assert.ok(tapsToFinish(g.state) >= 3);
});
