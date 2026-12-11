// Checks the new game's content and rules, so wording can be edited safely.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as c from '../js/content.js';

test('every decision has one right answer, a reason for each option, and the longest option is never the right one', () => {
  for (const [id, qs] of Object.entries(c.QUESTIONS)) {
    assert.equal(qs.length, 3, id);
    for (const { q, a } of qs) {
      assert.equal(a.length, 3, q); assert.equal(a.filter(o => o[2]).length, 1, q); assert.ok(a.every(o => o[1]), q);
      assert.ok(a.find(o => o[2])[0].length < Math.max(...a.map(o => o[0].length)), `the right answer is the longest: ${q}`);
    }
  }
});
test('the password clues match the passwords', () => {
  const six = c.STAFF.filter(p => p.pw && p.pw.length <= 6); assert.deepEqual(six.map(p => p.answer), ['brute']);
  assert.ok(c.STAFF.every(p => c.ATTACKS.some(a => a.id === p.answer)));
  const hours = 94 ** 6 / c.RATE / 3600; assert.ok(hours > 1 && hours < 24, 'six random characters fall within hours');
});
test('every password you can build: it holds exactly when all four checks pass, and the time shown agrees', () => {
  const tray = [...[1, 2, 3, 4].map(n => ({ text: `w${n}`, kind: 'word' })), ...c.TILES]; let held = 0;
  for (let m = 1; m < 1 << tray.length; m++) {
    const p = tray.filter((_, i) => m >> i & 1); if (p.length > c.MAX_PARTS) continue; held += c.holds(p);
    const name = p.map(x => x.text).join(' '), shown = /^([\d,]+) years?$/.exec(c.timeText(c.crackSeconds(p)));
    assert.equal(c.holds(p), c.CHECKS.every(([, ok]) => ok(p)), name);
    assert.equal(!!shown && +shown[1].replace(/,/g, '') >= c.GOAL_YEARS, c.holds(p), `${name} shows ${shown?.[0]}`);
  }
  assert.ok(held > 0);
});
test('there are enough sign-ins to deal five, and exactly two tricked people', () => {
  assert.equal(c.SIGNINS.filter(x => x.fake).length, 3); assert.equal(c.SIGNINS.filter(x => !x.fake).length, 3);
  assert.equal(c.MFA_LOG.filter(x => x.fake).length, 2);
});
test('one device is infected, and allowing or blocking everything both fail', () => {
  assert.equal(c.DEVICES.filter(x => x.infected).length, 1); assert.ok(c.DEVICES.every(x => x.infected || x.wrong));
  assert.equal(c.wrongRules(c.allOpen()).length, 4);
  assert.equal(c.wrongRules(Object.fromEntries(c.RULES.map(r => [r.id, false]))).length, 2);
});
test('the DPO report has one fact for each question, and a reason to leave out the others', () => {
  for (const [id] of c.REPORT) assert.equal(c.FACTS.filter(f => f[0] === id).length, 1, id);
  assert.ok(c.FACTS.every(f => f[0] || f[2]));
});
test('every piece of personal data in the files says what kind it is', () => {
  for (const x of c.DOCS) { assert.equal((x.lines.join(' ').match(/\[/g) || []).length, x.kinds.length, x.file); assert.ok(x.stamp, x.file); }
});
