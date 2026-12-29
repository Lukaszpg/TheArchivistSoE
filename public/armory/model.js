import D from './data.js'

export const tabs = [
  ['Bow & Crossbow', 'Passive & Magic', 'Javelin & Spear'],
  ['Fire Spells', 'Lightning Spells', 'Cold Spells'],
  ['Curses', 'Poison & Bone', 'Summoning'],
  ['Combat Skills', 'Offensive Auras', 'Defensive Auras'],
  ['Combat Skills', 'Masteries', 'Warcries'],
  ['Summoning', 'Shape Shifting', 'Elemental'],
  ['Traps', 'Shadow Arts', 'Martial Arts'],
]
const rare = ['', ...D.RareSuffix, ...D.RarePrefix]
const qualities = ['', 'Low Quality', '', 'Superior', 'Magic', 'Set', 'Rare', 'Unique', 'Crafted']
export const base = (i) => D.base[i.code] || ['Unknown item', 1, 1, 0, 0, 0, [-1]]
export function identity(i) {
  const b = base(i)
  const entry = (i.q === 7 ? D.unique : i.q === 5 ? D.sets : [])[i.id]
  // IDs moved between development builds. A mismatch must never name an unrelated unique.
  const match =
    entry &&
    (entry[1] === i.code ||
      (i.code === 'mywn' && i.id === 641) ||
      (b[3] && D.base[entry[1]]?.[6][0] === b[6][0] && b[6][0] >= 0))
  const pic = match && entry[2] >= 0 ? entry[2] : (b[6][i.pic] ?? b[6][0])
  let name = b[0],
    quality = qualities[i.q] || ''
  if (i.word) {
    quality = 'Runeword'
    name = D.words[i.children.map((c) => c.code).join('')] || name
  } else if (match) name = entry[0]
  else if (i.q === 7 && i.code === 'mywp' && i.id === 530) name = 'Fluid Motion'
  else if (i.q === 7 && i.code === 'mywp' && i.id === 670) name = 'The Shattered Eye'
  else if (i.q === 4 && i.affix)
    name = [D.MagicPrefix[i.affix[0]], name, D.MagicSuffix[i.affix[1]]].filter(Boolean).join(' ')
  else if ((i.q === 6 || i.q === 8) && i.affix)
    name =
      i.affix
        .map((n) => rare[n])
        .filter(Boolean)
        .join(' ') || name
  else if (i.q === 1 || i.q === 3) name = quality + ' ' + name
  return { name, pic, quality, unmatched: name === b[0] && !match && (i.q === 5 || i.q === 7) }
}
const ability = (n) => D.names[n] || 'Skill ' + n
const events = {
  195: 'on attack',
  196: 'on kill',
  197: 'on death',
  198: 'on striking',
  200: 'on cast',
  201: 'when struck',
  202: 'on block',
  203: 'on critical hit',
  205: 'on pierce',
}
export function describe([id, p, v], level) {
  const [key, , , , , fn, text, target, shift] = D.stats[id]
  const plus = v >= 0 ? '+' : ''
  if (id === 17) return plus + v + '% Enhanced Damage'
  if (id === 18 || [260, 288, 294, 361, 482, 526].includes(id)) return ''
  if (id === 83) return plus + v + ' to ' + (D.classes[p]?.[0] || 'Class') + ' Skills'
  if (id === 188) return plus + v + ' to ' + (tabs[p >> 3]?.[p & 7] || 'Skill Tab ' + p)
  if ([97, 107, 191, 565].includes(id))
    return (
      plus + v + (id === 565 ? '% Quality to ' : ' to ') + ability(p) + (id === 191 ? ' when equipped' : '')
    )
  if (id === 151) return 'Level ' + v + ' ' + ability(p) + ' Aura When Equipped'
  if (events[id])
    return (
      (id === 203 ? '' : v + '% chance to ') +
      'Cast level ' +
      (p & 63) +
      ' ' +
      ability(p >> 6) +
      ' ' +
      events[id]
    )
  if (id === 204)
    return 'Level ' + (p & 63) + ' ' + ability(p >> 6) + ' (' + (v & 255) + '/' + (v >> 8) + ' charges)'
  if ([291, 491, 516].includes(id)) return 'Special modifier #' + p
  if ([81, 108, 115, 117, 118, 152, 153, 299, 359, 360, 485, 535, 557, 580].includes(id))
    return text || key.replaceAll('_', ' ')
  if (id === 511) return 'Limited to ' + v
  if (id === 517) return v + ' Voices slots'
  const label = text && !text.includes('%') ? text : key.replace(/^(item|passive)_/, '').replaceAll('_', ' ')
  if (target != null) return '+' + Math.floor((v * level) / 2 ** shift) + ' ' + label + ' (based on level)'
  if (fn === 20) return '-' + v + '% ' + label
  if (label.endsWith('by')) return label + ' ' + v
  return plus + v + ([2, 4, 5, 7, 8, 9, 10, 19].includes(fn) ? '% ' : ' ') + label + (p ? ' [' + p + ']' : '')
}

export function socketMods(parent, child) {
  return D.gems[child.code]?.[base(parent)[7]] || child.mods
}
export function equipment(a) {
  return a.items.filter((i) => i.slot && (a.swap ? i.slot !== 4 && i.slot !== 5 : i.slot < 11))
}
export function total(a) {
  const gear = equipment(a)
  const active = gear.concat(a.items.filter((i) => !i.slot && base(i)[5] && i.y >= 4))
  const level = a.stats[12]
  const v = Array(583).fill(0)
  let defense = 0
  for (const item of active) {
    const mods = item.mods.concat(item.children.flatMap((c) => socketMods(item, c)))
    let armor = 0,
      flat = 0
    for (const [id, , value] of mods) {
      const row = D.stats[id]
      const k = row[7] ?? id
      const amount = row[7] == null ? value : Math.floor((level * value) / 2 ** row[8])
      if (k === 16 && base(item)[3] === 1) armor += amount
      else if (k === 31) flat += amount
      else v[k] += amount
    }
    defense += Math.floor(((item.def || 0) * (100 + armor)) / 100) + flat
  }
  const stat = (n) => a.stats[n] || 0
  const attr = [0, 1, 2, 3].map((n) => stat(n) + v[n])
  const [, hp, mp, ar, st] = D.classes[a.cls]
  const pool = (id, bonus, percent = 0) =>
    Math.floor((stat(id) / 256 + v[id]) * (1 + percent / 100) + bonus / 4)
  const life = pool(7, v[3] * hp, v[76]),
    mana = pool(9, v[1] * mp, v[77])
  const stamina = pool(11, v[3] * st)
  const spirit = Math.floor((((a.stats[241] ?? 100) + v[241]) * (100 + v[512])) / 100)
  const resist = [39, 43, 41, 45].map((n) => {
    const raw = v[n] + a.scrolls * 10 + [0, -40, -100][a.difficulty],
      cap = Math.min(90, 75 + v[n + 1])
    return { raw, cap, value: Math.min(raw, cap) }
  })
  const attack = attr[2] * 5 + ar - 35 + v[19]
  defense += Math.floor(attr[2] / 4)
  return { v, attr, life, mana, spirit, stamina, resist, attack, defense }
}

// Standard human-form breakpoints from BH/Drawing/Stats/StatsDisplay.cpp.
const fcr = [
  [7, 14, 22, 32, 48, 68, 99, 152],
  [9, 20, 37, 63, 105, 200],
  [9, 18, 30, 48, 75, 125],
  [9, 18, 30, 48, 75, 125],
  [9, 20, 37, 63, 105, 200],
  [4, 10, 19, 30, 46, 68, 99, 163],
  [8, 16, 27, 42, 65, 102, 174],
]
const fhr = [
  [6, 13, 20, 32, 52, 86, 174, 600],
  [5, 9, 14, 20, 30, 42, 60, 86, 142, 280],
  [5, 10, 16, 26, 39, 56, 86, 152, 377],
  [7, 15, 27, 48, 86, 200],
  [7, 15, 27, 48, 86, 200],
  [5, 10, 16, 26, 39, 56, 86, 152, 377],
  [7, 15, 27, 48, 86, 200],
]
export function advanced(a, s) {
  const { v, attack, defense, resist } = s
  const pct = (n) => n + '%'
  const next = (table, id) => pct(v[id]) + ' / ' + (table[a.cls].find((n) => n > v[id]) ?? 'Max')
  const elemental = ['Fire', 'Cold', 'Lightning', 'Poison', 'Magic']
  return [
    [
      'Combat',
      {
        'Base attack rating': attack,
        'Base defense': defense,
        'Attack speed': pct(v[93]),
        'Run / walk': pct(v[96]),
        'Cast rate / next': next(fcr, 105),
        'Hit recovery / next': next(fhr, 99),
        'Block rate': pct(v[102]),
        'Action speed': pct(v[315]),
        'Crushing blow': pct(v[136]),
        'Open wounds': pct(v[135]),
        'Deadly strike': pct(v[141]),
        'Life stolen': pct(v[60]),
        'Mana stolen': pct(v[62]),
        'Projectile pierce': pct(v[156] + v[166]),
      },
    ],
    [
      'Critical strikes',
      {
        'Added base chance': pct(v[570]),
        'Global increase': pct(v[258]),
        'Projectile increase': pct(v[567]),
        'Melee increase': pct(v[568]),
        'Spell incl. Energy': pct(v[569] + s.attr[1]),
        'Global multiplier bonus': pct(v[256]),
        'Projectile multiplier': pct(v[573]),
        'Melee multiplier': pct(v[574]),
        'Spell multiplier': pct(v[575]),
      },
    ],
    [
      'Resistance / cap',
      Object.fromEntries(resist.map(({ raw, cap }, i) => [elemental[i], raw + ' / ' + cap])),
    ],
    [
      'Defense',
      {
        'Physical reduction': v[34] + ' / ' + pct(v[36]),
        'Magic reduction': v[35] + ' / ' + pct(v[37]),
        'Curse resistance': pct(v[109]),
        'Poison length reduction': pct(v[110]),
        'Fire absorb': v[143] + ' / ' + pct(v[142]),
        'Cold absorb': v[149] + ' / ' + pct(v[148]),
        'Lightning absorb': v[145] + ' / ' + pct(v[144]),
        'Magic absorb': v[147] + ' / ' + pct(v[146]),
        'Attacker takes damage': v[78],
      },
    ],
    [
      'Mastery / pierce',
      Object.fromEntries(
        [329, 331, 330, 332, 357]
          .map((n, i) => [elemental[i], pct(v[n]) + ' / ' + pct(v[[333, 335, 334, 336, 358][i]])])
          .concat([['Physical pierce', pct(v[425])]]),
      ),
    ],
    [
      'Skills & resources',
      {
        'All skills': v[127],
        'Spirit at save': a.stats[240] ?? '—',
        'Spirit efficiency': pct(v[513]),
        'Global quality': pct(v[566]),
        'Cooldown recovery': pct(v[292]),
        'Trigger recovery': pct(v[579]),
        'Skill area': pct(v[263]),
        'Skill frequency': pct(v[267]),
        'Projectile damage': pct(v[518]),
        'Melee damage': pct(v[519]),
        'Magic find': pct(v[80]),
        'Gold find': pct(v[79]),
        'Experience gained': pct(v[85]),
        Stamina: s.stamina,
        'Unused stat points': a.stats[4] || 0,
      },
    ],
  ]
}
