export type PlanItem = { content: string; status: 'pending' | 'in_progress' | 'completed' }

export type Tokens = { input: number; output: number; cacheWrite: number; cacheRead: number }

export type Auftrag = {
  id: string
  project: string
  name: string
  plan: PlanItem[]
  done: string[]
  recap: string | null
  recaps: string[]
  ask: string | null
  waiting: boolean
  lastUser: string | null
  firstUsers: string[]
  mtime: number
  costUsd: number
  tokens: Tokens
  unpriced: string[]
  cwd: string | null
  questions: { total: number; open: number }
  cache: {
    at: string
    tokens: number
    ttlMin: number
    model: string
    coldUsd: number | null
    warmUsd: number | null
  } | null
  link?: string
  deskId?: string
  isSelf?: boolean
  agents?: Agent[]
}

export type Agent = { id: string; type: string; desc: string; running: boolean; at: number }

export type Scan = { sessions: Auftrag[]; at: number; error?: string; linkError?: string }

export type Summary = {
  mtime: number
  ziel: string
  erklaerung: string
  jetzt: string
  erreicht: string[]
  offen: string[]
  isLoading?: boolean
  error?: string
}

declare module 'claude-code' {
  interface PluginState {
    auftraege: {
      scan: Shaped<Scan>
      open: Shaped<string[]>
      hidden: Shaped<string[]>
      showHidden: Shaped<boolean>
      finished: Shaped<string[]>
      confirm: Shaped<string>
      showFinished: Shaped<boolean>
      summaries: Shaped<Record<string, Summary>>
      roles: Shaped<Record<string, string>>
      keepWarm: Shaped<Record<string, number>>
    }
  }
}
