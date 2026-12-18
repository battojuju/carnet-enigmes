import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parseNum, isClose } from './answer.ts'

test('parseNum handles fractions, commas, percents', () => {
  assert.equal(parseNum('2/3'), 2 / 3)
  assert.equal(parseNum('0,5'), 0.5)
  assert.equal(parseNum(' 66.7 % '), 0.667)
  assert.equal(parseNum('14'), 14)
  assert.equal(parseNum('1/0'), null)
  assert.equal(parseNum('abc'), null)
  assert.equal(parseNum(''), null)
})

test('isClose uses 1% relative tolerance by default', () => {
  assert.ok(isClose(0.667, 2 / 3))
  assert.ok(!isClose(0.6, 2 / 3))
  assert.ok(isClose(14.6, 14.7))
})
