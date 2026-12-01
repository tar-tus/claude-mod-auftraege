// Beide Balken bestehen aus genau BAR gleich breiten Kästchen, damit sie
// exakt gleich lang sind. Kein Emoji im Balken: Emojis sind nicht genau
// zwei Kästchen breit und würden den Balken verschieben.

export const BAR = 24
export const GREEN = '#4ade80'
export const BLUE = '#60a5fa'
export const CELL = '█'

export type Segment = { cells: number; color: string }

export function progressSegments(done: number, total: number, isWaiting: boolean): Segment[] {
  const filled = total > 0 ? Math.min(BAR, Math.max(0, Math.round((done / total) * BAR))) : 0
  if (!isWaiting) {
    return [
      { cells: filled, color: GREEN },
      { cells: BAR - filled, color: 'inactive' },
    ]
  }
  // Rotes Stopp-Kästchen genau an der Grenze zwischen Grün und Grau.
  const green = Math.min(filled, BAR - 1)
  return [
    { cells: green, color: GREEN },
    { cells: 1, color: 'error' },
    { cells: BAR - 1 - green, color: 'inactive' },
  ]
}

export function cacheSegments(leftMin: number, ttlMin: number): Segment[] {
  if (!(leftMin > 0) || !(ttlMin > 0)) return [{ cells: BAR, color: 'inactive' }]
  const share = Math.min(1, leftMin / ttlMin)
  const filled = Math.min(BAR, Math.max(1, Math.round(share * BAR)))
  const tone = share > 0.5 ? BLUE : share > 0.15 ? 'warning' : 'error'
  return [
    { cells: filled, color: tone },
    { cells: BAR - filled, color: 'inactive' },
  ]
}

// Füllstand des Chat-Gedächtnisses. Ab LIMIT Token: Übergabe und neuer Chat.
// Begründung: ab etwa 200.000 Token kostet jedes Neueinlesen über 1,50 $
// (Opus 5.5) und jede Antwort deutlich mehr; ein frischer Chat startet mit
// etwa 20.000 bis 40.000 Token.
export const LIMIT = 200_000
export const WARN = 120_000

export function fillSegments(tokens: number): Segment[] {
  const share = Math.min(1, Math.max(0, tokens / LIMIT))
  const filled = tokens > 0 ? Math.min(BAR, Math.max(1, Math.round(share * BAR))) : 0
  const tone = tokens >= LIMIT ? 'error' : tokens >= WARN ? 'warning' : GREEN
  return [
    { cells: filled, color: tone },
    { cells: BAR - filled, color: 'inactive' },
  ]
}

export function width(segments: Segment[]): number {
  return segments.reduce((sum, s) => sum + s.cells, 0)
}
