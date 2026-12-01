import { expect, test } from 'claude-code/testing'

import { baseName, groupOld } from './register'

test('ein alter Chat hängt unter dem aktuellen mit demselben Grundnamen', async () => {
  expect(baseName('Hausbau · alt 11.11.')).toBe('Hausbau')
  expect(baseName('Alt - Briefpapier · alt 12.11.')).toBe('Briefpapier')
  expect(baseName('Alt-AdressVerteiler: Phase 1 · alt 13.11.')).toBe('AdressVerteiler: Phase 1')
  expect(baseName('Alt - Dharma Remote-Setup11.11.')).toBe('Dharma Remote-Setup')
  const items = [
    { id: 'neu', name: 'Hausbau', mtime: 3 },
    { id: 'alt1', name: 'Hausbau · alt 10.11.', mtime: 1 },
    { id: 'alt2', name: 'Hausbau · alt 11.11.', mtime: 2 },
    { id: 'waise', name: 'Garten · alt 01.11.', mtime: 1 },
    { id: 'andere', name: 'Garten Plan', mtime: 1 },
  ]
  const g = groupOld(items)
  expect(g.parents.map(s => s.id)).toEqual(['neu', 'waise', 'andere'])
  expect(g.children.neu.map(s => s.id)).toEqual(['alt2', 'alt1'])
})
