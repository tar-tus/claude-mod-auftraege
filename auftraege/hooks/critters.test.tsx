import { expect, test } from 'claude-code/testing'

import { ROLES, critterSvg, guessRole } from './critters'
import { roleFor } from './register'

test('bekannte Agenten-Arten bekommen ihren Beruf', async () => {
  expect(guessRole('sicherheitspruefer')).toBe('polizist')
  expect(guessRole('technikpruefer')).toBe('mechaniker')
  expect(guessRole('textpruefer')).toBe('lektor')
  expect(guessRole('rechtsberater')).toBe('richter')
  expect(guessRole('entwickler')).toBe('programmierer')
  expect(guessRole('gestalter')).toBe('designer')
  expect(guessRole('web-fetch')).toBe('postbote')
  expect(guessRole('Explore')).toBe('detektiv')
  expect(guessRole('Plan')).toBe('architekt')
  expect(guessRole('argus')).toBe(undefined)
})

test('jeder Agent bekommt einen Namen, auch ganz unbekannte', async () => {
  const a = { id: 'x', type: 'argus', desc: '', running: true, at: 0 }
  expect(roleFor(a, {})).toBe('helfer')
  expect(roleFor(a, { argus: 'polizist' })).toBe('polizist')
  expect(roleFor({ ...a, desc: 'Stichprobe Geheimnisse' }, {})).toBe('polizist')
})

test('jede Figur ist gültig und klein genug', async () => {
  for (const r of ROLES) {
    for (const isRunning of [true, false]) {
      const svg = critterSvg(r, isRunning, 'Tipp <&>')
      expect(svg.startsWith('<svg')).toBe(true)
      expect(svg.endsWith('</svg>')).toBe(true)
      expect(svg.length < 131072).toBe(true)
      expect(svg.includes('<style>')).toBe(isRunning)
    }
  }
})
