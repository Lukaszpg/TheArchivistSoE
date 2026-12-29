import D from './data.js'

// Illustrative character only. No private save bytes are shipped.
const item = (code, mods = [], props = {}) => ({
  code,
  x: 0,
  y: 0,
  slot: 0,
  children: [],
  mods: mods.map(([id, v, p = 0]) => [id, p, v]),
  ...props,
})
const unique = (id, slot, mods, props = {}) =>
  item(D.unique[id][1], mods, { id, q: 7, slot, level: 92, ...props })
const all = (n) => [0, 1, 2, 3].map((k) => [k, n])
const res = (n) => [39, 41, 43, 45].map((k) => [k, n])
const skills = { 6: 20, 7: 1, 11: 1, 12: 20, 16: 1, 21: 1, 22: 20, 26: 20, 9: 10, 29: 1, 33: 6, 23: 3 }
export const example = {
  name: 'Aelith',
  cls: 0,
  difficulty: 2,
  hc: false,
  swap: false,
  scrolls: 3,
  stats: { 0: 115, 1: 15, 2: 265, 3: 160, 5: 0, 7: 163328, 9: 54528, 11: 92160, 12: 93, 240: 100, 241: 100 },
  points: D.trees[0].map(([id]) => skills[id] || 0),
  items: [
    unique(344, 1, [[127, 1], [16, 50], [31, 135], [99, 30], [36, 14], ...res(26)], {
      def: 164,
      sockets: 2,
      children: [item('r30'), item('r24')],
    }),
    unique(272, 2, [[127, 2], ...all(6), ...res(27), [263, 9]]),
    unique(311, 3, [[16, 144], [152, 1], [153, 1], [96, 45], ...res(29), [0, 27], [519, 7]], { def: 588 }),
    unique(
      266,
      4,
      [
        [0, 20],
        [2, 20],
        [17, 338],
        [218, 16],
        [93, 40],
        [62, 8],
        [81, 1],
        [203, 4, 240 * 64 + 40],
      ],
      { sockets: 1, children: [item('r13')] },
    ),
    unique(459, 5, [
      [22, 65],
      [35, 12],
      [118, 1],
      [121, 75],
      [141, 20],
      [188, 2, 1],
    ]),
    unique(275, 6, [
      [153, 1],
      [54, 15],
      [55, 45],
      [148, 5],
      [9, 40],
      [2, 19],
      [19, 228],
    ]),
    unique(268, 7, [
      [216, 4],
      [127, 1],
      [60, 5],
      [11, 50],
    ]),
    unique(
      243,
      8,
      [
        [238, 8],
        [2, 18],
        [156, 33],
        [31, 50],
        [16, 140],
        [22, 17],
      ],
      { def: 35 },
    ),
    unique(
      240,
      9,
      [
        [3, 10],
        [0, 10],
        [80, 48],
        [96, 25],
        [16, 172],
        [21, 15],
        [22, 25],
      ],
      { def: 47 },
    ),
    item(
      'ulg',
      [
        [93, 20],
        [39, 50],
        [121, 150],
        [31, 25],
      ],
      { slot: 10, q: 5, id: 96, def: 62, level: 90 },
    ),
    item(
      'crs',
      [
        [127, 1],
        [93, 40],
        [17, 225],
        [97, 4, 149],
      ],
      { slot: 11, word: true, sockets: 5, children: ['r11', 'r08', 'r23', 'r24', 'r27'].map((c) => item(c)) },
    ),
    item(
      'uit',
      [
        [127, 2],
        [105, 32],
        [99, 55],
        [9, 96],
      ],
      {
        slot: 12,
        def: 141,
        word: true,
        sockets: 4,
        children: ['r07', 'r10', 'r09', 'r11'].map((c) => item(c)),
      },
    ),
    ...['r24', 'r30', 'r28', 'r23', 'r15', 'r01', 'gpr', 'gpy', 'gpv', 'gpb', 'gpg', 'skz'].map((c, i) =>
      item(c, [], { x: i % 6, y: Math.floor(i / 6) }),
    ),
    ...[1, 2, 4].map((pic, j) =>
      item(
        'jew',
        [
          [93, 15],
          [17, 36],
        ],
        { pic, x: 7 + j, y: 0, q: 4, level: 88 },
      ),
    ),
    unique(
      359,
      0,
      [
        [80, 38],
        [79, 143],
        [87, 14],
      ],
      { x: 0, y: 4 },
    ),
    ...[0, 2, 1, 0, 1, 2, 0].map((pic, j) =>
      item(
        'cm3',
        [
          [188, 1, 0],
          [7, 31 + j],
        ],
        { pic, x: j + 1, y: 4, q: 4, level: 92 },
      ),
    ),
    ...[0, 1, 2, 0, 2, 1, 0, 2, 1].map((pic, x) =>
      item(
        'cm1',
        [
          [7, 17 + (x % 4)],
          [41, 9],
        ],
        { pic, x, y: 7, q: 4, level: 86 },
      ),
    ),
    unique(400, 0, [[83, 2, 0], [3, 45], [1, 17], ...res(18)], { x: 8, y: 4 }),
    unique(381, 0, [[127, 1], [3, 39], [1, 17], ...res(17), [85, 29]], { x: 8, y: 6 }),
    unique(
      613,
      0,
      [
        [2, 25],
        [19, 200],
        [83, 1, 0],
      ],
      { x: 9, y: 5 },
    ),
  ],
}
