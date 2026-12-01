import { expect, test } from 'claude-code/testing'

import { BAR, CELL, LIMIT, cacheSegments, fillSegments, progressSegments, width } from './bars'

test('der Füllstand-Balken ist immer gleich lang und ab der Grenze rot', async () => {
  for (let t = 0; t <= 500_000; t += 7_000) expect(width(fillSegments(t))).toBe(BAR)
  expect(fillSegments(LIMIT)[0].color).toBe('error')
  expect(fillSegments(LIMIT)[0].cells).toBe(BAR)
  expect(fillSegments(50_000)[0].cells).toBe(6)
})

test('beide Balken sind in jedem Zustand exakt gleich lang', async () => {
  for (let total = 1; total <= 12; total++) {
    for (let done = 0; done <= total; done++) {
      expect(width(progressSegments(done, total, false))).toBe(BAR)
      expect(width(progressSegments(done, total, true))).toBe(BAR)
    }
  }
  for (const ttl of [5, 60]) {
    for (let left = -10; left <= ttl + 5; left += 0.5) {
      expect(width(cacheSegments(left, ttl))).toBe(BAR)
    }
  }
})

test('das Stopp-Kästchen sitzt genau an der Grenze Grün zu Grau', async () => {
  const segs = progressSegments(3, 4, true)
  expect(segs[0].cells).toBe(18)
  expect(segs[1].color).toBe('error')
  expect(segs[1].cells).toBe(1)
})

const SESSION = {
  id: 'a1',
  project: 'E--Test',
  name: 'Testauftrag',
  plan: [
    { content: 'Eins', status: 'completed' },
    { content: 'Zwei', status: 'completed' },
    { content: 'Drei', status: 'completed' },
    { content: 'Vier', status: 'in_progress' },
  ],
  done: [],
  recap: null,
  recaps: [],
  ask: 'Passt das?',
  waiting: true,
  lastUser: null,
  firstUsers: [],
  mtime: Date.now() - 10 * 60000,
  costUsd: 1,
  tokens: { input: 0, output: 0, cacheWrite: 0, cacheRead: 0 },
  unpriced: [],
  cwd: 'E:\\Test',
  questions: { total: 3, open: 1 },
  cache: {
    at: new Date(Date.now() - 20 * 60000).toISOString(),
    tokens: 100000,
    ttlMin: 60,
    model: 'claude-opus-5-5',
    coldUsd: 0.8,
    warmUsd: 0.02,
  },
}

test('im Fenster haben beide Balken gleich viele Kästchen, Text steht darunter', async ($, on) => {
  on('state.get', (_, e) =>
    e.key === 'scan'
      ? { value: { value: { shape: 'scan-2', value: { sessions: [SESSION], at: Date.now() } }, version: 1 } }
      : { value: { value: undefined, version: 0 } },
  )
  for (const surface of ['desktop', 'terminal'] as const) {
    const ui = await $.ui.mount({
      plugin: 'auftraege',
      component: 'Pane',
      requestId: 'auftraege',
      surface,
      props: {
        title: 'Aufträge',
        isFocused: false,
        bodyColumns: 60,
        placement: 'dock',
        scroll: { offset: 0, bodyRows: 80 },
        view: {},
      },
    })
    const bars = (await ui.findAll({ type: 'Text', text: new RegExp(`^${CELL}+$`) })).filter(b =>
      b.children.some(c => typeof c === 'object'),
    )
    expect(bars.length).toBe(3)
    for (const bar of bars) expect(bar.text.length).toBe(BAR)
    expect((await ui.find({ type: 'Text', text: /Füllstand: 100 Tsd\. von 200 Tsd\./ }))?.text).toBeDefined()
    expect((await ui.find({ type: 'Button', text: /Übergabe/ }))?.text).toBeDefined()
    expect((await ui.find({ type: 'Text', text: /Fortschritt: 3 von 4 erledigt/ }))?.text).toContain('wartet')
    expect((await ui.find({ type: 'Text', text: /Cache: noch 40 Min/ }))?.text).toContain('Neueinlesen')
    await ui.unmount()
  }
})
