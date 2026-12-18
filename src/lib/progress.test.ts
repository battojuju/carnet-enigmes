import { test } from 'node:test'
import assert from 'node:assert/strict'
import { empty, grade, streak, dailySet, addDays, level, levelProgress } from './progress.ts'

test('level progress spans 0..1 between levels', () => {
  assert.equal(level(0), 1); assert.equal(levelProgress(0), 0)
  assert.equal(level(50), 2); assert.equal(levelProgress(50), 0)
  assert.equal(levelProgress(125), 0.5)
})

test('addDays crosses months', () => {
  assert.equal(addDays('2026-01-31', 1), '2026-02-01')
  assert.equal(addDays('2026-03-01', -1), '2026-02-28')
})

test('grade moves Leitner boxes', () => {
  let p = grade(empty(), 'a', true, 1, '2026-01-01')
  assert.equal(p.cards.a.box, 1)
  assert.equal(p.cards.a.due, '2026-01-04')
  p = grade(p, 'a', true, 1, '2026-01-04')
  assert.equal(p.cards.a.box, 2)
  assert.equal(p.cards.a.due, '2026-01-11')
  p = grade(p, 'a', false, 1, '2026-01-11')
  assert.equal(p.cards.a.box, 0)
  assert.equal(p.xp, 23)
})

test('hinted right answer keeps the box and halves XP', () => {
  const p = grade(empty(), 'a', true, 2, '2026-01-01', true)
  assert.equal(p.cards.a.box, 0)
  assert.equal(p.cards.a.due, '2026-01-02')
  assert.equal(p.xp, 10)
  assert.equal(p.cards.a.lastOk, true)
})

test('streak counts consecutive days, tolerates not-yet-played today', () => {
  const p = { ...empty(), days: ['2026-01-01', '2026-01-02', '2026-01-03'] }
  assert.equal(streak(p, '2026-01-03'), 3)
  assert.equal(streak(p, '2026-01-04'), 3)
  assert.equal(streak(p, '2026-01-05'), 0)
})

test('dailySet: due reviews first, then new, frozen for the day', () => {
  let p = grade(empty(), 'b', false, 1, '2026-01-01') // due 01-02
  const r = dailySet(p, ['a', 'b', 'c', 'd'], '2026-01-02')
  assert.deepEqual(r.ids, ['b', 'a', 'c'])
  p = grade(r.p, 'a', true, 1, '2026-01-02')
  assert.deepEqual(dailySet(p, ['a', 'b', 'c', 'd'], '2026-01-02').ids, ['b', 'a', 'c'])
})
