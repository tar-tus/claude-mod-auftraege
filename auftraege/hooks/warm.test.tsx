import { expect, test } from 'claude-code/testing'

import { warmDue } from './register'


  test('1-Stunden-Cache wird erst kurz vor Ablauf aufgefrischt', () => {
    expect(warmDue(30, 60)).toBe(false)
    expect(warmDue(4, 60)).toBe(true)
  })
  test('5-Minuten-Cache wird bei unter 2 Minuten aufgefrischt', () => {
    expect(warmDue(3, 5)).toBe(false)
    expect(warmDue(1.5, 5)).toBe(true)
  })
