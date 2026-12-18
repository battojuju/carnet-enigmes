import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parseNum, isClose, matches } from './answer.ts'

test('parseNum handles fractions, commas, percents', () => {
  assert.equal(parseNum('2/3'), 2 / 3)
  assert.equal(parseNum('0,5'), 0.5)
  assert.equal(parseNum(' 66.7 % '), 0.667)
  assert.equal(parseNum('14'), 14)
  assert.equal(parseNum('1/0'), null)
  assert.equal(parseNum('abc'), null)
  assert.equal(parseNum(''), null)
})

test('matches accepts a bare percent for probabilities', () => {
  assert.equal(matches('99', 0.99), true)
  assert.equal(matches('9', 0.0902, 0.01), true)
  assert.equal(matches('14', 14.7, 0.1), false)
  assert.equal(matches('2/3', 2 / 3), true)
  assert.equal(matches('x', 0.5), null)
})

test('isClose uses 1% relative tolerance by default', () => {
  assert.ok(isClose(0.667, 2 / 3))
  assert.ok(!isClose(0.6, 2 / 3))
  assert.ok(isClose(14.6, 14.7))
})
