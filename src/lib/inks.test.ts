import { test } from 'node:test'
import assert from 'node:assert/strict'
import { rewordColors } from './inks.ts'

test('colour words follow the recolouring, with agreement', () => {
  const stats = { o: 'b', b: 'k', y: 'm' } as const
  assert.equal(rewordColors('la droite, en orange, et les points bleus', stats), 'la droite, en bleu, et les points noirs')
  assert.equal(rewordColors('Orange : tests', stats), 'Bleu : tests')
  assert.equal(rewordColors('la 2e est bleue', { b: 'k' }), 'la 2e est noire')
  assert.equal(rewordColors('5 jaunes, rouge', { y: 'm' }), '5 gris, rouge')
  assert.equal(rewordColors('un orange', {}), 'un orange')
})
