// Mini-Figuren für die Agenten: ein kleines Pixel-Wesen, das seinen Beruf
// maßlos übertreibt. 16 x 16 Pixel, Animation per CSS im SVG.

export const ROLES = [
  'polizist',
  'richter',
  'lektor',
  'mechaniker',
  'programmierer',
  'designer',
  'detektiv',
  'postbote',
  'architekt',
  'helfer',
] as const
export type Role = (typeof ROLES)[number]

export const ROLE_NAME: Record<Role, string> = {
  polizist: 'Polizist',
  richter: 'Richter',
  lektor: 'Lektor',
  mechaniker: 'Mechaniker',
  programmierer: 'Programmierer',
  designer: 'Designer',
  detektiv: 'Detektiv',
  postbote: 'Postbote',
  architekt: 'Architekt',
  helfer: 'Helfer',
}

// Feste Zuordnung nach Stichwort; die Reihenfolge zählt
// ("sicherheitspruefer" ist Polizist, nicht Mechaniker).
const RULES: [RegExp, Role][] = [
  [/sicher|secur|polizei|geheim|secret|schutz/, 'polizist'],
  [/recht|legal|jur|anwalt|vertrag/, 'richter'],
  [/text|lektor|schreib|writ|copy|korrektur|sprach/, 'lektor'],
  [/techni|test|qa\b|pruef|prüf|review|check/, 'mechaniker'],
  [/entwick|develop|code|program|coder|engineer/, 'programmierer'],
  [/gestalt|design|grafik|layout|maler|art\b/, 'designer'],
  [/fetch|web|abruf|download|bote|mail/, 'postbote'],
  [/explore|such|search|recherch|research|find|detekt|stichprobe/, 'detektiv'],
  [/plan|architekt|konzept|entwurf/, 'architekt'],
  [/general|helfer|claude|assist/, 'helfer'],
]

// Rolle nach Stichwort, sonst undefined (dann wählt das Modell).
export function guessRole(type: string, desc = ''): Role | undefined {
  const t = type.toLowerCase()
  for (const [re, role] of RULES) if (re.test(t)) return role
  const d = desc.toLowerCase()
  for (const [re, role] of RULES) if (re.test(d)) return role
  return undefined
}

export function isRole(v: unknown): v is Role {
  return typeof v === 'string' && (ROLES as readonly string[]).includes(v)
}

const BODY = '#D97757'
const INK = '#2b1d16'

function r(x: number, y: number, w: number, h: number, fill: string, cls = ''): string {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${cls ? ` class="${cls}"` : ''}/>`
}

type Parts = { hat?: string; front?: string; tool?: string; extra?: string; back?: string; noArms?: boolean; css: string }

// Jede Rolle: Kopfbedeckung, Ausrüstung und ihre eigene Übertreibung.
const PARTS: Record<Role, Parts> = {
  polizist: {
    hat: r(4, 3, 8, 2, '#1f3a8a') + r(3, 5, 10, 1, '#0f1f4d') + r(7, 3, 2, 1, '#f5c542') + r(7, 1, 2, 2, '#e5484d', 'sir'),
    front: r(4, 7, 2, 1, INK) + r(10, 7, 2, 1, INK) + r(7, 10, 2, 2, '#f5c542'),
    tool: `<g class="tl">${r(14, 4, 1, 5, '#222')}</g>`,
    css:
      '.sir{animation:sir .4s steps(1) infinite}@keyframes sir{50%{fill:#3b82f6}}' +
      '.tl{transform-origin:14px 9px;animation:swing .5s ease-in-out infinite alternate}@keyframes swing{from{transform:rotate(-35deg)}to{transform:rotate(35deg)}}',
  },
  // Lockenpracht: weiß-graue Lockenperücke bis zu den Schultern, schwarze Robe, Hammer knallt.
  richter: {
    hat:
      r(4, 2, 8, 1, '#f4f4f4') + r(3, 3, 10, 1, '#b8b8b8') + r(3, 4, 10, 1, '#f4f4f4') + r(3, 5, 10, 1, '#b8b8b8') +
      [6, 7, 8, 9, 10].map(y => r(2, y, 2, 1, y % 2 ? '#b8b8b8' : '#f4f4f4') + r(12, y, 2, 1, y % 2 ? '#b8b8b8' : '#f4f4f4')).join(''),
    front: r(4, 10, 8, 2, '#111') + r(7, 10, 2, 2, '#fff'),
    tool: `<g class="tl">${r(14, 6, 1, 5, '#8b5a2b')}${r(12, 3, 4, 3, '#5c3a1a')}</g>`,
    extra: r(12, 14, 4, 1, '#5c3a1a') + r(15, 12, 1, 1, '#f5c542', 'bam') + r(12, 12, 1, 1, '#f5c542', 'bam'),
    css:
      '.tl{transform-origin:14px 11px;animation:hit .5s cubic-bezier(.6,0,1,1) infinite}@keyframes hit{0%{transform:rotate(-60deg)}70%{transform:rotate(25deg)}100%{transform:rotate(-60deg)}}' +
      '.bam{opacity:0;animation:bam .5s steps(1) infinite}@keyframes bam{70%{opacity:1}92%{opacity:0}}',
  },
  lektor: {
    hat: r(5, 4, 6, 2, '#6b4f3a'),
    front:
      '<rect x="4.5" y="7.5" width="3" height="2.5" fill="#ffffff55" stroke="#222" stroke-width=".8"/>' +
      '<rect x="8.5" y="7.5" width="3" height="2.5" fill="#ffffff55" stroke="#222" stroke-width=".8"/>',
    extra: r(0, 10, 3, 4, '#fff') + r(0, 11, 2, 1, '#bbb') + r(0, 13, 2, 1, '#bbb') + r(1, 12, 1, 1, '#e5484d', 'mk'),
    tool: `<g class="tl">${r(2, 8, 1, 4, '#e5484d')}${r(2, 12, 1, 1, '#222')}</g>`,
    css:
      '.tl{animation:scr .15s steps(1) infinite}@keyframes scr{50%{transform:translate(-1px,1px)}}' +
      '.mk{animation:mk .9s steps(1) infinite}@keyframes mk{50%{fill:#fff}}',
  },
  mechaniker: {
    hat: r(4, 3, 8, 1, '#f2c230') + r(3, 4, 10, 2, '#f2c230') + r(2, 5, 12, 1, '#c99a10'),
    front: r(4, 10, 8, 2, '#2f5fa8'),
    tool: `<g class="tl">${r(14, 5, 1, 4, '#9aa3ad')}${r(13, 3, 1, 2, '#9aa3ad')}${r(15, 3, 1, 2, '#9aa3ad')}</g>`,
    extra: r(15, 1, 1, 1, '#ffd84d', 'sp') + r(12, 1, 1, 1, '#ffd84d', 'sp2'),
    css:
      '.tl{transform-origin:14px 7px;animation:spin .8s steps(8) infinite}@keyframes spin{to{transform:rotate(360deg)}}' +
      '.sp,.sp2{opacity:0;animation:sp .4s steps(1) infinite}.sp2{animation-delay:.2s}@keyframes sp{50%{opacity:1}}',
  },
  programmierer: {
    hat: r(3, 5, 10, 1, '#333') + r(2, 7, 1, 3, '#333') + r(13, 7, 1, 3, '#333'),
    front: r(3, 10, 10, 3, '#6e7681') + r(4, 10, 8, 1, '#3fb950', 'scr'),
    extra: r(0, 11, 2, 2, '#8b5a2b') + r(0, 9, 1, 1, '#ccc', 'stm'),
    css:
      '.arm{animation:type .12s steps(1) infinite}.arm2{animation-delay:.06s}@keyframes type{50%{transform:translateY(1px)}}' +
      '.scr{animation:scr .3s steps(1) infinite}@keyframes scr{50%{fill:#7ee787}}' +
      '.stm{animation:stm 1s steps(3) infinite}@keyframes stm{to{transform:translateY(-3px);opacity:0}}',
  },
  designer: {
    hat: r(4, 4, 8, 2, '#c0392b') + r(7, 3, 1, 1, '#c0392b'),
    front: r(6, 10, 4, 1, INK),
    tool: `<g class="tl">${r(14, 5, 1, 4, '#8b5a2b')}${r(14, 3, 1, 2, '#e5484d', 'tip')}</g>`,
    extra: r(0, 2, 1, 1, '#3b82f6', 'd1') + r(1, 13, 1, 1, '#f2c230', 'd2') + r(15, 13, 1, 1, '#3fb950', 'd3'),
    css:
      '.tl{transform-origin:14px 9px;animation:swing .35s ease-in-out infinite alternate}@keyframes swing{from{transform:rotate(-40deg)}to{transform:rotate(30deg)}}' +
      '.tip{animation:tip 1.2s steps(1) infinite}@keyframes tip{33%{fill:#3b82f6}66%{fill:#f2c230}}' +
      '.d1,.d2,.d3{opacity:0;animation:pop 1.2s steps(1) infinite}.d2{animation-delay:.4s}.d3{animation-delay:.8s}@keyframes pop{30%{opacity:1}}',
  },
  detektiv: {
    hat: r(4, 4, 8, 2, '#8b5a2b') + r(3, 5, 10, 1, '#5c3a1a') + r(7, 3, 2, 1, '#8b5a2b'),
    front: r(8, 11, 3, 1, '#5c3a1a'),
    tool:
      '<g class="tl"><rect x="11.5" y="7.5" width="3" height="3" fill="#bde3ff88" stroke="#555" stroke-width="1"/>' +
      r(14, 11, 1, 2, '#555') + '</g>',
    extra: r(10, 9, 1, 1, '#ccc', 'smk'),
    css:
      '.tl{animation:look 1.6s ease-in-out infinite alternate}@keyframes look{from{transform:translateX(0)}to{transform:translateX(-7px)}}' +
      '.smk{animation:smk 1s steps(3) infinite}@keyframes smk{to{transform:translate(1px,-4px);opacity:0}}',
  },
  postbote: {
    hat: r(4, 4, 8, 2, '#f2c230') + r(3, 5, 10, 1, '#c99a10'),
    front: r(3, 10, 4, 3, '#c99a10'),
    tool: `<g class="tl">${r(13, 6, 3, 2, '#fff')}${r(13, 6, 3, 1, '#ddd')}</g>`,
    css:
      '.b{animation:run .25s steps(1) infinite}@keyframes run{50%{transform:translateY(-1px)}}' +
      '.l1{animation:leg .25s steps(1) infinite}.l2{animation:leg .25s steps(1) infinite .125s}' +
      '.tl{animation:wave .5s steps(1) infinite}@keyframes wave{50%{transform:translateY(-2px)}}',
  },
  // Wolkenkratzer-Wahn: baut Stockwerk um Stockwerk, bis der Turm umkippt.
  architekt: {
    hat: r(4, 4, 8, 2, '#f2c230') + r(3, 5, 10, 1, '#c99a10'),
    back:
      '<g class="tw">' +
      [0, 1, 2, 3, 4, 5, 6]
        .map(i => r(0, 13 - i * 2, 3, 2, i % 2 ? '#9aa3ad' : '#6e7681', `f${i}`) + r(1, 13 - i * 2, 1, 1, '#ffd84d', `f${i}`))
        .join('') +
      '</g>',
    css:
      '.tw{transform-origin:3px 15px;animation:tw 2.8s steps(1) infinite}' +
      '@keyframes tw{86%{transform:rotate(0)}90%{transform:rotate(-30deg)}94%{transform:rotate(-80deg);opacity:1}100%{transform:rotate(-80deg);opacity:0}}' +
      [0, 1, 2, 3, 4, 5, 6]
        .map(i => `.f${i}{opacity:0;animation:f${i} 2.8s steps(1) infinite}@keyframes f${i}{${i * 11}%{opacity:1}}`)
        .join(''),
  },
  // Krake mit 8 Armen: jeder Arm hält etwas anderes und winkt im eigenen Takt.
  helfer: {
    noArms: true,
    extra: (
      [
        [1, 5, '#9aa3ad'], [1, 8, '#e5484d'], [1, 11, '#3b82f6'], [2, 2, '#f2c230'],
        [13, 5, '#3fb950'], [13, 8, '#8b5cf6'], [13, 11, '#ffffff'], [12, 2, '#f97316'],
      ] as [number, number, string][]
    )
      .map(([x, y, c], i) => `<g class="a${i}">${r(x, y, 2, 2, BODY)}${r(x < 8 ? x - 1 : x + 2, y, 1, 1, c)}</g>`)
      .join(''),
    css:
      [0, 1, 2, 3, 4, 5, 6, 7].map(i => `.a${i}{animation:w .${2 + (i % 3)}s steps(1) infinite ${i * 0.05}s}`).join('') +
      '@keyframes w{50%{transform:translateY(-2px)}}',
  },
}

const BASE_CSS =
  '.b{animation:bob .6s steps(1) infinite}@keyframes bob{50%{transform:translateY(-1px)}}' +
  '.l1{animation:leg .6s steps(1) infinite}.l2{animation:leg .6s steps(1) infinite .3s}@keyframes leg{50%{transform:translateY(-1px)}}'

function esc(s: string): string {
  return s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string)
}

// SVG einer Figur. Läuft der Agent nicht, steht die Figur still und blass.
export function critterSvg(role: Role, isRunning: boolean, title = ''): string {
  const p = PARTS[role]
  const isTyping = role === 'programmierer'
  const arms = p.noArms
    ? ''
    : r(1, 8, 2, 2, BODY, isTyping ? 'arm' : '') + r(13, 8, 2, 2, BODY, isTyping ? 'arm arm2' : '')
  const body =
    r(3, 6, 10, 6, BODY) + r(5, 8, 1, 2, INK) + r(10, 8, 1, 2, INK) + arms + (p.hat ?? '') + (p.front ?? '') + (p.tool ?? '')
  const legs = r(4, 12, 1, 2, BODY, 'l1') + r(6, 12, 1, 2, BODY, 'l2') + r(9, 12, 1, 2, BODY, 'l1') + r(11, 12, 1, 2, BODY, 'l2')
  const css = isRunning ? `<style>${BASE_CSS}${p.css}</style>` : ''
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="16" height="16" shape-rendering="crispEdges"` +
    `${isRunning ? '' : ' opacity="0.45"'}>` +
    (title ? `<title>${esc(title)}</title>` : '') +
    css +
    (p.back ?? '') +
    `<g class="b">${body}</g>${legs}${p.extra ?? ''}</svg>`
  )
}
