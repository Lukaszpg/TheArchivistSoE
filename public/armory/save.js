import D from './data.js'
import { pack, unpack } from './snapshot.js'
D.stats[582] = ['legacy_skill_levels', 10, 0, 0, 0, 1, 'to Skill Levels (legacy)']

function check(test, why = 'Invalid or incomplete Armory data.') {
  if (!test) throw new Error(why)
}

class Bits {
  constructor(bytes, offset) {
    this.bytes = bytes
    this.pos = offset * 8
  }
  read(width) {
    check(this.pos + width <= this.bytes.length * 8)
    let value = 0
    for (let i = 0; i < width; i++, this.pos++) {
      value |= ((this.bytes[this.pos >> 3] >> (this.pos & 7)) & 1) << i
    }
    return value >>> 0
  }
  get end() {
    return Math.ceil(this.pos / 8)
  }
}

function tag(b, i, s) {
  return b[i] === s.charCodeAt(0) && b[i + 1] === s.charCodeAt(1)
}

function attributes(b, width) {
  const bits = new Bits(b, 767)
  const stats = {}
  for (;;) {
    const id = bits.read(width)
    if (id === (1 << width) - 1) break
    const n = D.stats[id]?.[4]
    check(n && !(id in stats))
    const value = bits.read(n)
    if (id < 13 || id === 240 || id === 241) stats[id] = value
  }
  check(tag(b, bits.end, 'if') && tag(b, bits.end + 35, 'JM') && stats[12] === b[43])
  return [stats, bits.end + 2]
}

function modifiers(bits, width, legacy) {
  const result = []
  for (;;) {
    const first = bits.read(width)
    if (first === (1 << width) - 1) return result
    const count = { 17: 2, 48: 2, 50: 2, 52: 2, 54: 3, 57: 3 }[first] || 1
    for (let id = first; id < first + count; id++) {
      const row = D.stats[id]
      check(row?.[1] && result.length < 256)
      // Older saves used narrower FHR and splash fields. Stat 515 was reassigned.
      const size = (legacy && { 99: 8, 359: 7, 515: 10 }[id]) || row[1]
      result.push([
        legacy && id === 515 ? 582 : id,
        bits.read(legacy === 2 && id === 511 ? 0 : row[2]),
        bits.read(size) - row[3],
      ])
    }
  }
}

function decodeItem(b, start, width, legacy = false) {
  const bits = new Bits(b, start + 2)
  const read = (n) => bits.read(n)
  const flags = read(32)
  read(10)
  const loc = read(3),
    slot = read(4),
    x = read(4),
    y = read(4),
    page = read(3)
  check(!(flags & 0x10000)) // ears have no base item code
  const code = String.fromCharCode(read(8), read(8), read(8), read(8)).trim()
  const base = D.base[code]
  const item = { code, slot: loc === 1 ? slot : 0, x, y, mods: [], children: [] }
  const children = read(3)
  const wrap = () => ({ item, children, loc, page, end: bits.end })
  if (flags & 0x200000) return wrap()
  read(32) // discard the item fingerprint
  item.level = read(7)
  const q = (item.q = read(4))
  if (read(1)) item.pic = read(3)
  if (read(1)) read(11)
  if (q === 1 || q === 3) read(3)
  else if (q === 4) item.affix = [read(11), read(11)]
  else if (q === 5 || q === 7) item.id = read(12)
  else if (q === 6 || q === 8) {
    item.affix = [read(8), read(8)]
    for (let j = 0; j < 6; j++) if (read(1)) read(11)
  }
  if (flags & 0x4000000) {
    item.word = true
    read(16)
  }
  if (flags & 0x400000) item.eth = true
  if (flags & 0x1000000)
    for (let j = 0; j < 16 && read(7); j++) {
      /* personalized */
    }
  if (code === 'tbk' || code === 'ibk') read(5)
  read(1)
  check(base)
  if (base[3] === 1) item.def = read(16) - 300
  if (base[3] && read(8)) read(9)
  if (base[4]) item.qty = read(9)
  if (flags & 0x800) item.sockets = read(4)
  let set = q === 5 ? read(5) : 0
  item.mods = modifiers(bits, width, legacy)
  for (; set; set >>= 1) if (set & 1) modifiers(bits, width, legacy)
  if (item.word) item.mods.push(...modifiers(bits, width, legacy))
  return wrap()
}

// The list count excludes socket children. Never scan past the corpse list
// into the mercenary or trailing mod data when building a shareable snapshot.
function items(b, start, width) {
  const count = b[start + 2] | (b[start + 3] << 8)
  check(count <= 512)
  const list = []
  let offset = start + 4
  function next(nested) {
    check(tag(b, offset, 'JM'), 'The player item list is incomplete.')
    const bits = new Bits(b, offset + 7)
    bits.read(2)
    const loc = bits.read(3),
      slot = bits.read(4),
      x = bits.read(4),
      y = bits.read(4),
      page = bits.read(3)
    const code = String.fromCharCode(bits.read(8), bits.read(8), bits.read(8), bits.read(8)).trim()
    const ear = !!(b[offset + 4] & 1)
    // Simple records (including Mephisto’s Soulstone) have no socket
    // children. Their trailing bits need not be zero.
    const simple = !!(b[offset + 4] & 0x20)
    const children = ear || simple ? 0 : bits.read(3)
    check(nested ? loc === 6 : loc !== 6)
    let item
    const layouts =
      width === 10
        ? [
            [10, true],
            [10, false],
          ]
        : [
            [12, false],
            [12, true],
          ]
    if (width === 10) layouts.push([10, 2]) // before jewel-limit gained a parameter
    if (code === 'box') layouts.push([9, false])
    for (const [size, legacy] of layouts) {
      try {
        const parsed = decodeItem(b, offset, size, legacy)
        check(tag(b, parsed.end, 'JM'))
        item = parsed.item
        offset = parsed.end
        break
      } catch {
        /* retry a known historical field layout */
      }
    }
    if (!item) {
      // Preserve position and base type for incompatible historical records.
      // The next header and final corpse marker are validated separately.
      item = {
        code: !ear && D.base[code] ? code : '?',
        slot: loc === 1 ? slot : 0,
        x,
        y,
        partial: true,
        mods: [],
        children: [],
      }
      offset += 14
      while (offset < b.length - 1 && !tag(b, offset, 'JM')) offset++
      check(offset < b.length - 1)
    }
    if (width === 10 && item.q === 7 && item.id !== undefined) {
      // Only remap known historical (base, unique ID) pairs, never an ID alone.
      const current = {
        ascc645: 613,
        mywz671: 639,
        mywn672: 640,
        mywn673: 641,
        mywp673: 641,
        mywz674: 642,
        mywn675: 643,
        mywp676: 644,
      }[item.code + item.id]
      if (current !== undefined) item.id = current
    }
    if (!nested) {
      for (let j = 0; j < children; j++) item.children.push(next(true))
      if (loc === 1 || (loc === 0 && page === 1)) list.push(item)
    }
    return item
  }
  for (let i = 0; i < count; i++) next(false)
  check(tag(b, offset, 'JM') && b[offset + 2] <= 1 && b[offset + 3] === 0, 'Unsupported item list boundary.')
  return list
}

export function parseSave(b) {
  check(b instanceof Uint8Array && b.length >= 810 && b.length <= 2097152, 'Choose a full SoE .d2s save.')
  const view = new DataView(b.buffer, b.byteOffset, b.byteLength)
  check(
    view.getUint32(0, true) === 0xaa55aa55 &&
      view.getUint32(4, true) === 96 &&
      view.getUint32(8, true) === b.length &&
      tag(b, 765, 'gf'),
    'Expected an intact classic SoE v96 .d2s save.',
  )
  const name = String.fromCharCode(...b.slice(20, 36)).split('\0')[0]
  for (const width of [12, 9]) {
    let a
    try {
      a = attributes(b, width)
    } catch {
      continue
    }
    const [stats, p] = a
    const build = {
      name,
      cls: b[40],
      hc: !!(b[36] & 4),
      swap: b[16] === 1,
      difficulty: b[170] & 128 ? 2 : b[169] & 128 ? 1 : 0,
      scrolls: [419, 515, 611].filter((i) => b[i] & 128).length,
      stats,
      points: [...b.slice(p, p + 33)],
      items: items(b, p + 33, width === 9 ? 10 : 12),
    }
    return validate(build)
  }
  throw new Error('Unrecognized SoE character or skill layout. Use a standard-mode SoE save.')
}

function validate(a) {
  check(a && typeof a === 'object' && !Array.isArray(a))
  const int = (x, max = 65535, min = 0) => Number.isInteger(x) && x >= min && x <= max
  check(typeof a?.name === 'string' && /^[a-zA-Z0-9_ -]{1,16}$/.test(a.name))
  check(
    int(a.cls, 6) &&
      int(a.difficulty, 2) &&
      int(a.scrolls, 3) &&
      typeof a.hc === 'boolean' &&
      typeof a.swap === 'boolean',
  )
  check(Array.isArray(a.points) && a.points.length === 33 && a.points.every((n) => int(n, 255)))
  check(
    a.stats &&
      typeof a.stats === 'object' &&
      !Array.isArray(a.stats) &&
      int(a.stats[12], 99, 1) &&
      Object.entries(a.stats).every(
        ([k, n]) => (int(+k, 13) || k === '240' || k === '241') && int(n, 4294967295),
      ),
  )
  check(Array.isArray(a.items) && a.items.length <= 92)
  function checkItem(i, nested) {
    check(typeof i?.code === 'string' && (Object.hasOwn(D.base, i.code) || i.code === '?'))
    check(int(i.slot, 12) && int(i.x, 15) && int(i.y, 15))
    if (!nested && !i.slot) check(i.x < 10 && i.y < 8)
    for (const k of ['id', 'pic', 'sockets', 'level', 'qty', 'def']) if (k in i) check(int(i[k], 65535, -300))
    if ('q' in i) check(int(i.q, 15))
    for (const k of ['word', 'eth', 'partial']) if (k in i) check(typeof i[k] === 'boolean')
    if ('sockets' in i) check(int(i.sockets, 15))
    if (i.affix) check(Array.isArray(i.affix) && i.affix.length === 2 && i.affix.every((n) => int(n)))
    check(
      Array.isArray(i.mods) &&
        i.mods.length <= 512 &&
        i.mods.every(
          (m) =>
            Array.isArray(m) &&
            m.length === 3 &&
            int(m[0], 582) &&
            D.stats[m[0]] &&
            int(m[1], 4294967295) &&
            int(m[2], 4294967295, -2147483648),
        ),
    )
    check(Array.isArray(i.children) && i.children.length <= (nested ? 0 : 7))
    i.children.forEach((c) => checkItem(c, true))
  }
  a.items.forEach((i) => checkItem(i, false))
  return a
}

async function transform(bytes, stream) {
  const reader = new Blob([bytes]).stream().pipeThrough(stream).getReader()
  const chunks = []
  let size = 0
  for (;;) {
    const { value, done } = await reader.read()
    if (done) break
    size += value.length
    if (size > 262144) {
      await reader.cancel()
      throw new Error('Build exceeds the size limit.')
    }
    chunks.push(value)
  }
  return new Uint8Array(await new Blob(chunks).arrayBuffer())
}

export async function encode(a) {
  const raw = pack(validate(a))
  check(raw.length <= 262144, 'Build is too large to share in a URL.')
  const bytes = await transform(raw, new CompressionStream('deflate'))
  check(bytes.length < 48000, 'Build is too large to share in a URL.')
  return (
    '#v2.' +
    btoa(String.fromCharCode(...bytes))
      .replaceAll('+', '-')
      .replaceAll('/', '_')
      .replace(/=+$/, '')
  )
}
export async function decode(hash) {
  check(/^#v[12]\.[a-zA-Z0-9_-]{1,64000}$/.test(hash))
  const bytes = Uint8Array.from(atob(hash.slice(4).replaceAll('-', '+').replaceAll('_', '/')), (c) =>
    c.charCodeAt(0),
  )
  const raw = await transform(bytes, new DecompressionStream('deflate'))
  return validate(hash.startsWith('#v2.') ? unpack(raw) : JSON.parse(new TextDecoder().decode(raw)))
}
