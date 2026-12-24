import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { evaluateVisit, findVisits } from '../dist/index.js';
const m = (n) => n * 60000;
for (const [index, row] of JSON.parse(readFileSync('test/parity.json', 'utf8')).entries()) {
  test('shared case ' + index + ' ' + row[9], () => {
    const [
      now,
      o,
      c,
      e,
      s,
      travelMinutes,
      waitMinutes,
      serviceMinutes,
      bufferMinutes,
      reason,
      latest,
      finish,
    ] = row;
    const r = evaluateVisit(
      {
        id: 'library',
        windows: [{ opens: m(o), closes: m(c), lastEntry: m(e), lastStart: m(s) }],
        travelMinutes,
        waitMinutes,
        serviceMinutes,
        bufferMinutes,
      },
      m(now),
    );
    assert.deepEqual(
      [r.reason, r.latestDeparture, r.finish],
      [reason, latest === null ? null : m(latest), m(finish)],
    );
  });
}
const venue = {
  id: 'x',
  windows: [
    { opens: 0, closes: m(60) },
    { opens: m(120), closes: m(200) },
  ],
  travelMinutes: 10,
  serviceMinutes: 20,
};
test('breaks split windows', () => assert.equal(evaluateVisit(venue, m(31)).windowIndex, 1));
test('keep closed offices only on request', () => {
  const closed = { ...venue, windows: [] };
  assert.equal(findVisits([closed], { now: 0 }).length, 0);
  assert.equal(findVisits([closed], { now: 0, includeMisses: true })[0].reason, 'no-window');
});
test('invalid input', () => {
  for (const v of [
    { ...venue, travelMinutes: -1 },
    { ...venue, waitMinutes: 0.5 },
    { ...venue, windows: [{ opens: 20, closes: 0 }] },
  ])
    assert.throws(() => evaluateVisit(v, 0));
  assert.throws(() => evaluateVisit(venue, new Date('bad')));
});
test('sorts by finish without mutating the input', () => {
  const list = [venue, { ...venue, id: 'y', travelMinutes: 1 }];
  assert.equal(findVisits(list, { now: 0 })[0].id, 'y');
  assert.equal(list[0].id, 'x');
});
test('offset instants represent elapsed time across DST', () => {
  const opens = new Date('2027-03-14T01:50:00-05:00'),
    closes = new Date('2027-03-14T03:20:00-04:00');
  assert.equal(evaluateVisit({ ...venue, windows: [{ opens, closes }] }, opens).slackMinutes, 0);
});
