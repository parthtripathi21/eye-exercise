import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EXERCISES } from '../src/exercises.js';
import { readFace, readHand, score } from '../src/scoring.js';
import { createSession, reportText } from '../src/session.js';

const r = (extra) => ({ gaze: 0, turn: 0, jawOpen: 0, chin: 0, open: 0, ...extra });

test('eye: direction, centre and head turn', () => {
  assert.equal(score('eye', 'left', r({ gaze: -0.5 })).score, 100);
  assert.equal(score('eye', 'left', r({ gaze: 0.5 })).score, 0);
  assert.equal(score('eye', 'centre', r()).score, 100);
  assert.match(score('eye', 'right', r({ gaze: 0.5, turn: 0.2 })).hint, /head still/);
});

test('jaw and hands targets', () => {
  assert.equal(score('jaw', 'open', r({ jawOpen: 0.6 })).score, 100);
  assert.equal(score('jaw', 'closed', r({ jawOpen: 0.6 })).score, 0);
  assert.equal(score('hands', 'fist', r({ open: 0 })).score, 100);
  assert.equal(score('hands', 'spread', r({ open: 0 })).score, 0);
  assert.equal(score('hands', 'fist', null).score, 0);
});

test('readers turn tracker output into readings', () => {
  assert.equal(readFace({}), null);
  assert.equal(readHand({ worldLandmarks: [] }), null);
  const hand = (tip) => {
    const p = Array.from({ length: 21 }, () => ({ x: 0, y: 1, z: 0 }));
    p[0] = { x: 0, y: 0, z: 0 };
    for (const i of [8, 12, 16, 20]) p[i] = { x: 0, y: tip, z: 0 };
    return readHand({ worldLandmarks: [p] }).open;
  };
  assert.equal(hand(1), 0);
  assert.equal(hand(2), 1);
});

test('full session finishes and reports', () => {
  const session = createSession(EXERCISES.eye);
  let guard = 0;
  while (!session.state.done && guard++ < 10000) session.tick(0.1, 80);
  const report = session.report(new Date('2026-12-28T12:00:00+05:30'));
  assert.equal(report.accuracy, 80);
  assert.equal(report.roundsDone, 5);
  assert.ok(Math.abs(report.seconds - 35) <= 2);
  assert.match(reportText(report), /Accuracy: 80%/);
  assert.match(reportText(report), /Date: 28 Dec 2026/);
});

test('stopping early marks the unfinished round', () => {
  const session = createSession(EXERCISES.jaw);
  for (let i = 0; i < 100; i++) session.tick(0.1, 50);
  const report = session.report();
  assert.equal(report.roundsDone, 1);
  assert.equal(report.rounds.length, 2);
  assert.match(reportText(report), /unfinished/);
});
