// v2 wire format. Keep these lists in order. Item codes are literal strings,
// so rebuilding the game data in a different order cannot change a link.
const stats = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 240, 241]
const fields = ['q', 'level', 'id', 'pic', 'sockets', 'def', 'qty', 'affix', 'eth', 'word', 'partial']
const flags = ['eth', 'word', 'partial']

export function pack(a) {
  const bytes = []
  // Unsigned base-128 integers. Arithmetic keeps all 32 bits of signed
  // and unsigned stat values, even after folding negative rolls.
  function put(n) {
    while (n >= 128) {
      bytes.push((n & 127) | 128)
      n = Math.floor(n / 128)
    }
    bytes.push(n)
  }
  const signed = (n) => put(n < 0 ? -2 * n - 1 : 2 * n)
  function text(s) {
    put(s.length)
    for (const c of s) bytes.push(c.charCodeAt(0))
  }
  function optional(records, keys) {
    for (const obj of records) {
      put(keys.reduce((m, k, bit) => (Object.hasOwn(obj, k) ? m | (1 << bit) : m), 0))
    }
    for (const k of keys) {
      for (const obj of records) {
        if (!Object.hasOwn(obj, k)) continue
        if (k === 'affix') obj[k].forEach(put)
        else if (flags.includes(k)) put(Number(obj[k]))
        else signed(obj[k])
      }
    }
  }

  text(a.name)
  put(a.cls)
  put(Number(a.hc) | (Number(a.swap) << 1) | (a.difficulty << 2) | (a.scrolls << 4))
  optional([a.stats], stats)
  bytes.push(...a.points)
  put(a.items.length)
  // Parents first, then their socket contents in order. Store each field
  // together so DEFLATE can reuse repeated codes, flags and modifier IDs.
  for (const i of a.items) put(i.children.length)
  const items = a.items.concat(a.items.flatMap((i) => i.children))
  for (const i of items) text(i.code)
  for (const i of items) put(i.slot)
  for (const i of items) bytes.push(i.x | (i.y << 4))
  optional(items, fields)
  for (const i of items) put(i.mods.length)
  const mods = items.flatMap((i) => i.mods)
  for (const [id] of mods) put(id)
  for (const [, param] of mods) put(param)
  for (const [, , value] of mods) signed(value)
  return Uint8Array.from(bytes)
}

export function unpack(bytes) {
  let pos = 0
  function check(ok) {
    if (!ok) throw new Error('Invalid or incomplete Armory snapshot.')
  }
  function byte() {
    check(pos < bytes.length)
    return bytes[pos++]
  }
  function get(max = 0xffffffff) {
    let n = 0
    for (let shift = 0; shift <= 28; shift += 7) {
      const b = byte()
      n += (b & 127) * 2 ** shift
      if (b < 128) {
        check(n <= max)
        return n
      }
    }
    throw new Error('Invalid snapshot integer.')
  }
  function signed() {
    const n = get(0x1fffffffe)
    return n % 2 ? -(n + 1) / 2 : n / 2
  }
  const list = (n, read) => Array.from({ length: n }, () => read())
  const text = (max) => String.fromCharCode(...list(get(max), byte))
  function optional(records, keys) {
    const masks = records.map(() => get(2 ** keys.length - 1))
    keys.forEach((k, bit) => {
      records.forEach((obj, j) => {
        if (!(masks[j] & (1 << bit))) return
        if (k === 'affix') obj[k] = [get(), get()]
        else if (flags.includes(k)) obj[k] = Boolean(get(1))
        else obj[k] = signed()
      })
    })
  }

  const name = text(16)
  const cls = get(6)
  const options = get(63)
  const a = {
    name,
    cls,
    hc: Boolean(options & 1),
    swap: Boolean(options & 2),
    difficulty: (options >> 2) & 3,
    scrolls: options >> 4,
    stats: {},
  }
  optional([a.stats], stats)
  a.points = list(33, byte)
  const blank = () => ({ children: [] })
  a.items = list(get(92), () => ({ children: list(get(7), blank) }))
  const items = a.items.concat(a.items.flatMap((i) => i.children))
  for (const i of items) i.code = text(4)
  for (const i of items) i.slot = get(12)
  for (const i of items) {
    const xy = byte()
    i.x = xy & 15
    i.y = xy >> 4
  }
  optional(items, fields)
  let count = 0
  for (const i of items) {
    const n = get(512)
    count += n
    check(count * 3 <= bytes.length - pos)
    i.mods = list(n, () => [])
  }
  const mods = items.flatMap((i) => i.mods)
  for (const m of mods) m.push(get(582))
  for (const m of mods) m.push(get())
  for (const m of mods) m.push(signed())
  check(pos === bytes.length)
  return a
}
