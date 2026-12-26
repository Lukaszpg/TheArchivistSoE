import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import D from '../../public/armory/data.js'
import { parseSave, encode, decode } from '../../public/armory/save.js'
import { total, identity, equipment } from '../../public/armory/model.js'
import { example } from '../../public/armory/example.js'

// Build a small synthetic bitstream, with an carried magic jewel and a stash item.
// The production module never writes game saves.
function fixture(width = 12) {
  const b = new Uint8Array(1200)
  let pos = 0
  function bits(n, size) {
    for (let i = 0; i < size; i++, pos++) b[pos >> 3] |= ((n >>> i) & 1) << (pos % 8)
  }
  const bytes = (s) => {
    for (const c of s) bits(c.charCodeAt(0), 8)
  }
  const align = () => {
    pos = Math.ceil(pos / 8) * 8
  }
  bits(0xaa55aa55, 32)
  bits(96, 32)
  pos = 20 * 8
  bytes('Test')
  b[43] = 93
  pos = 765 * 8
  bytes('gf')
  bits(0, width)
  bits(133, 10)
  bits(12, width)
  bits(93, 7)
  bits(15, width)
  bits(987654, 25)
  bits(2 ** width - 1, width)
  align()
  bytes('if')
  bits(18, 8)
  pos += 32 * 8
  bytes('JM')
  bits(2, 16)
  for (const page of [1, 5]) {
    bytes('JM')
    bits(16, 32)
    bits(105, 10)
    bits(0, 7)
    bits(2, 4)
    bits(4, 4)
    bits(page, 3)
    bytes('jew ')
    bits(0, 3)
    bits(123456, 32)
    bits(86, 7)
    bits(4, 4)
    bits(0, 2)
    bits(0, 22)
    bits(0, 1)
    const w = width === 9 ? 10 : 12
    bits(99, w)
    bits(130, width === 9 ? 8 : 10)
    bits(2 ** w - 1, w)
    align()
  }
  bytes('JM')
  bits(0, 16)
  const result = b.slice(0, pos / 8)
  new DataView(result.buffer).setUint32(8, result.length, true)
  return result
}
test('Both stat layouts omit stash gold, stash items and fingerprints', () => {
  for (const width of [9, 12]) {
    const a = parseSave(fixture(width))
    assert.equal(a.name, 'Test')
    assert.equal(a.points[0], 18)
    assert.equal(a.stats[0], 133)
    assert.equal(a.stats[15], undefined)
    assert.equal(a.items.length, 1)
    assert.deepEqual(a.items[0].mods, [[99, 0, 30]])
    assert.equal(total(a).v[99], 0, 'loose jewels give no stats')
    assert.ok(!JSON.stringify(a).includes('123456'))
  }
})
test('Every class has 33 saved skill positions and three populated trees', () => {
  assert.equal(D.trees.length, 7)
  for (const tree of D.trees) {
    assert.equal(tree.length, 33)
    for (const n of [1, 2, 3]) {
      const nodes = tree.filter((s) => s[1] === n && s[2])
      assert.ok(nodes.length >= 5)
      assert.ok(nodes.every((s) => s[4] >= 0))
      assert.equal(new Set(nodes.map((s) => s[2] * 10 + s[3])).size, nodes.length)
    }
  }
})
test('Active set, socket effects, charm area and resistance cap', () => {
  const a = structuredClone(example)
  assert.equal(identity(equipment(a).find((i) => i.slot === 4)).name, 'Windforce')
  assert.equal(total(a).v[93], 80)
  assert.equal(total(a).resist[0].value, 75)
  const before = total(a).life
  a.items.find((i) => i.code === 'cm1' && i.x === 0).y = 2
  assert.equal(before - total(a).life, 17)
  a.swap = true
  assert.equal(identity(equipment(a).find((i) => i.slot === 11)).name, 'Call to Arms')
  assert.equal(total(a).v[93], 60)
})
test('Fragment preserves equipment and selected weapons, rejects damaged data', async () => {
  const a = { ...example, swap: true }
  assert.deepEqual(await decode(await encode(a)), a)
  await assert.rejects(decode('#v1.corrupt'))
  await assert.rejects(encode({ ...a, name: '<img>' }))
  await assert.rejects(encode({ ...a, items: [{ ...a.items[0], q: '" onload=' }] }))
  assert.throws(() => parseSave(fixture().slice(0, -5)))
})
for (const [index, path] of process.argv.slice(2).entries()) {
  test('Local fixture ' + (index + 1), async () => {
    const a = parseSave(readFileSync(path))
    assert.deepEqual(await decode(await encode(a)), a)
    assert.ok(a.items.flatMap((i) => [i, ...i.children]).every((i) => !i.partial))
  })
}
