import D from './data.js'
import { glyph } from './glyphs.js'
import { parseSave, encode, decode } from './save.js'
import { tabs, base, identity, describe, socketMods, equipment, total, advanced } from './model.js'
import { example } from './example.js'

const $ = (s) => document.querySelector(s)
const esc = (x) =>
  String(x).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const num = (n) => n.toLocaleString('en-US')
const sum = (arr) => arr.reduce((a, b) => a + b, 0)
const slotNames = [
  '',
  'Head',
  'Amulet',
  'Body',
  'Weapon',
  'Off hand',
  'Ring',
  'Ring',
  'Belt',
  'Boots',
  'Gloves',
  'Weapon II',
  'Off hand II',
]
const diffs = ['Normal', 'Nightmare', 'Hell']
const modal = $('#modal'),
  tip = $('#tip')
let build,
  sample,
  view,
  page,
  revision = 0
const title = (t) => '<h2><i></i>' + esc(t) + '<i></i></h2>'
const divider = (t) => '<h3>' + esc(t) + '</h3>'
function sprite(n, scale = 1) {
  if (!(n >= 0)) return '<b class="missing">?</b>'
  return (
    '<span class="sprite" style="--x:' +
    (n % 32) +
    ';--y:' +
    Math.floor(n / 32) +
    ';--s:' +
    scale +
    ';--rows:' +
    D.atlasRows +
    '"></span>'
  )
}
function row(k, v, cls = '') {
  return '<div class="row ' + cls + '"><span>' + esc(k) + '</span><strong>' + esc(v) + '</strong></div>'
}
function character() {
  const b = build,
    s = total(b),
    cls = D.classes[b.cls][0]
  const basic =
    divider('Attributes') +
    ['Strength', 'Dexterity', 'Vitality', 'Energy']
      .map((k, i) => row(k, num(s.attr[[0, 2, 3, 1][i]])))
      .join('') +
    divider('Resources') +
    row('Life', num(s.life), 'life') +
    row('Mana', num(s.mana), 'mana') +
    row('Max Spirit', num(s.spirit), 'spirit') +
    divider('Resistances') +
    ['Fire', 'Cold', 'Lightning', 'Poison']
      .map((k, i) => row(k, s.resist[i].value + '%', k.toLowerCase()))
      .join('')
  const detail =
    '<div class="adHint">Scroll for more stats</div>' +
    advanced(b, s)
      .map(
        ([k, group]) =>
          divider(k) +
          Object.entries(group)
            .map(([label, v]) => row(label, v))
            .join(''),
      )
      .join('')
  $('#character').innerHTML = `
    <div class="portrait" data-class="${cls}">
      <div class="hero"></div>
      <span class="badge">${sample ? 'Example build' : b.hc ? 'Hardcore' : 'Softcore'}</span>
      <div class="identity"><h2>${esc(b.name)}</h2><div>Level ${b.stats[12]} ${cls} <em>◆</em> ${diffs[b.difficulty]}</div></div>
    </div>
    <div class="switch stats"><button data-view="0" aria-pressed="${!view}">Basic</button><button data-view="1" aria-pressed="${!!view}">Advanced</button></div>
    <div class="readout ${view ? 'advanced' : ''}" tabindex="0">${view ? detail : basic}</div>
    <button class="info" data-notes>ⓘ Save-derived stats</button>`
}
function itemButton(i) {
  const id = identity(i)
  const scale = /^r[0-9]{2}s?$/.test(i.code) ? 0.55 : i.slot ? 1.34 : 1.23
  const label = esc(id.name)
  const art = id.pic >= 0 ? sprite(id.pic, scale) : glyph(i.code) || '<small>' + esc(i.code) + '</small>'
  const sockets = i.sockets
    ? '<span class="sockets">' +
      Array.from(
        { length: i.sockets },
        (_, n) => '<i class="' + (i.children[n] ? 'filled' : '') + '"></i>',
      ).join('') +
      '</span>'
    : ''
  return `<button aria-label="${label}" class="item q${i.q || 0}" data-item="${build.items.indexOf(i)}">${art}${sockets}${i.qty > 1 ? '<small class="qty">' + i.qty + '</small>' : ''}</button>`
}
function inventory() {
  const worn = equipment(build)
  const bag = build.items.filter((i) => !i.slot)
  const slots = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
    .map((n) => {
      const slot = build.swap && (n === 4 || n === 5) ? n + 7 : n
      const item = worn.find((i) => i.slot === slot)
      return (
        '<div class="slot slot' +
        n +
        '">' +
        (item ? itemButton(item) : '<small>' + slotNames[slot] + '</small>') +
        '</div>'
      )
    })
    .join('')
  const items = bag
    .map((i) => {
      const [, w, h] = base(i)
      return `<div class="cell" style="grid-area:${i.y + 1}/${i.x + 1}/span ${Math.min(h, 8 - i.y)}/span ${Math.min(w, 10 - i.x)}">${itemButton(i)}</div>`
    })
    .join('')
  $('#equipment').innerHTML = `
    <div class="panelTitle">${title('Equipment')}</div>
    <div class="paper">
      <div class="switch weapons" aria-label="Weapon set">
        <button aria-label="Weapon set I" data-swap="0" aria-pressed="${!build.swap}">I</button>
        <button aria-label="Weapon set II" data-swap="1" aria-pressed="${build.swap}">II</button>
      </div>
      <div class="seal"></div>${slots}
    </div>
    <div class="storage">${title('Inventory')}<div class="bag">${items}</div></div>`
}
function skills() {
  const tree = D.trees[build.cls]
  const points = build.points
  const entries = tree.map(([id, p, r, c, icon, level, req], index) => ({
    id,
    p,
    r,
    c,
    icon,
    level,
    req,
    index,
    value: points[index],
  }))
  const visible = entries.filter((s) => s.p === page && s.r && s.c)
  let paths = ''
  for (const node of visible)
    for (const id of node.req) {
      const start = visible.find((s) => s.id === id)
      if (!start) continue
      const x = (start.c - 0.5) * 100,
        y = (start.r - 0.5) * 100,
        dx = (node.c - 0.5) * 100,
        dy = (node.r - 0.5) * 100
      const active = start.value && node.value
      const path =
        x === dx || y === dy
          ? 'M' + x + ' ' + y + ' L' + dx + ' ' + dy
          : 'M' + x + ' ' + y + ' V' + (y + 48) + ' H' + dx + ' V' + dy
      paths += '<path d="' + path + '" class="' + (active ? 'active' : '') + '"/>'
    }
  const buttons = tabs[build.cls]
    .map(
      (t, index) =>
        `<button data-page="${index + 1}" aria-pressed="${index + 1 === page}">${esc(t)}</button>`,
    )
    .join('')
  const nodes = visible
    .map(
      (
        s,
      ) => `<button data-skill="${s.index}" aria-label="${esc(D.names[s.id])}, ${s.value} points" class="node ${s.value ? 'learned' : ''}" style="grid-area:${s.r}/${s.c}">
      ${sprite(s.icon, 1.08)}<b>${s.value}</b></button>`,
    )
    .join('')
  const other = entries.filter((s) => s.value && (!s.r || !s.c || !s.p))
  $('#skills').innerHTML = `
    <div class="panelTitle">${title('Skill Trees')}</div>
    <div class="switch pages">${buttons}</div>
    <div class="tree">
      <svg viewBox="0 0 300 600" preserveAspectRatio="none" aria-hidden="true">${paths}</svg>
      ${nodes}
    </div>
    <div class="skillTotals">${row('Points in tree', sum(visible.map((s) => s.value)))}${row('Total assigned', sum(points))}${row('Unspent points', build.stats[5] || 0)}
    ${other.map((s) => row(D.names[s.id], s.value)).join('')}</div>`
}
function render() {
  hideTip()
  character()
  inventory()
  skills()
  $('#build').hidden = false
  document.title = build.name + ' · ' + D.classes[build.cls][0] + ' · SoE Armory'
}
function message(text = '') {
  $('#status').textContent = text
  $('#status').hidden = !text
}
function show(a, demo = false) {
  build = structuredClone(a)
  view = 0
  sample = demo
  const totals = [1, 2, 3].map((p) => sum(D.trees[a.cls].map((n, i) => (n[1] === p ? a.points[i] : 0))))
  page = totals.indexOf(Math.max(...totals)) + 1
  const incomplete = a.items.flatMap((i) => [i, ...i.children]).filter((i) => i.partial).length
  message(
    incomplete
      ? incomplete + ' item records could only be partially read. Their missing bonuses are excluded.'
      : '',
  )
  render()
}
function itemInfo(i) {
  const { name, quality, unmatched } = identity(i),
    b = base(i)
  const line = (mod) => esc(describe(mod, build.stats[12]))
  const mods = i.mods.map(line).filter(Boolean)
  const children = i.children.map(
    (c) =>
      '<div class="child">' +
      esc(identity(c).name) +
      '<br><span>' +
      socketMods(i, c).map(line).filter(Boolean).join('<br>') +
      '</span></div>',
  )
  return `<div class="details q${i.q || 0}"><h4>${esc(name)}</h4>
    ${name !== b[0] ? esc(b[0]) + '<br>' : ''}
    <small>${[quality, i.eth ? 'Ethereal' : '', i.level ? 'Item level ' + i.level : '', i.qty ? 'Quantity ' + i.qty : ''].filter(Boolean).join(' · ')}</small>
    ${i.def != null ? '<div>Base defense ' + i.def + '</div>' : ''}
    ${b[9] ? '<div>Base damage ' + b[9] + ' – ' + b[10] + '</div>' : ''}
    ${mods.length ? '<div class="mods">' + mods.join('<br>') + '</div>' : ''}
    ${i.sockets ? '<div>Socketed (' + i.children.length + ' / ' + i.sockets + ')</div>' : ''}
    ${children.join('')}
    ${b[5] && !i.slot ? '<small>' + (i.y >= 4 ? 'Active charm' : 'Outside charm area') + '</small>' : ''}
    ${i.partial ? '<p>Unsupported item layout. Modifiers unavailable.</p>' : ''}
    ${unmatched ? '<p>Specific name unavailable for this item version.</p>' : ''}</div>`
}
function details(button) {
  if (button.hasAttribute('data-item')) return itemInfo(build.items[button.dataset.item])
  const index = Number(button.dataset.skill)
  const [id, p, , , , level, req] = D.trees[build.cls][index]
  return `<div class="details"><h4>${esc(D.names[id])}</h4>${esc(tabs[build.cls][p - 1])}
    <div class="mods">Assigned points &nbsp; ${build.points[index]}</div>
    <div>Required level &nbsp; ${level}</div>
    ${req.length ? '<p>Requires ' + esc(req.map((n) => D.names[n]).join(', ')) + '</p>' : ''}</div>`
}
function hideTip() {
  tip.hidden = true
}
function tooltip(btn) {
  if (modal.open) return
  tip.innerHTML = details(btn)
  tip.hidden = false
  const r = btn.getBoundingClientRect()
  const x = r.right + 12 + tip.offsetWidth < innerWidth ? r.right + 12 : r.left - tip.offsetWidth - 12
  tip.style.left = Math.max(6, Math.min(innerWidth - tip.offsetWidth - 6, x)) + 'px'
  tip.style.top = Math.max(6, Math.min(innerHeight - tip.offsetHeight - 6, r.top - 36)) + 'px'
}
function dialog(html) {
  hideTip()
  $('#content').innerHTML = html
  if (!modal.open) modal.showModal()
}
$('#close').onclick = () => modal.close()
modal.onclick = (e) => {
  if (e.target === modal) modal.close()
}
const selector = '[data-skill],[data-item]'
document.addEventListener('pointerover', (e) => {
  const btn = e.target.closest(selector)
  if (e.pointerType === 'mouse' && btn) tooltip(btn)
})
document.addEventListener('pointerout', (e) => {
  if (e.target.closest(selector)) hideTip()
})
document.addEventListener('focusin', (e) => {
  if (e.target.matches(selector) && e.target.matches(':focus-visible')) tooltip(e.target)
})
document.addEventListener('focusout', hideTip)
document.addEventListener('scroll', hideTip, true)
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') hideTip()
})
$('#build').onclick = (e) => {
  const btn = e.target.closest('button')
  if (!btn) return
  const d = btn.dataset
  if (btn.matches(selector)) dialog(details(btn))
  if ('page' in d) {
    page = +d.page
    skills()
    $('[data-page="' + page + '"]').focus({ preventScroll: true })
  }
  if ('view' in d) {
    view = +d.view
    character()
    $('[data-view="' + view + '"]').focus({ preventScroll: true })
  }
  if ('swap' in d) {
    build.swap = !!+d.swap
    render()
    $('[data-swap="' + d.swap + '"]').focus({ preventScroll: true })
  }
  if ('notes' in d) notes()
}
function notes() {
  dialog(
    title('Stat calculations') +
      `<p>Basic values combine saved attributes, active equipment, socket bonuses and charms in the bottom four rows. Switch I / II to compare weapons.</p>
    <p>Life, mana and maximum Spirit are estimates. Resistances include ${build.scrolls * 10}% from consumed scrolls and the ${diffs[build.difficulty]} penalty (${[0, -40, -100][build.difficulty]}%). Advanced shows uncapped values and caps.</p>
    <p>Advanced follows the BH stat panel. Scroll the list for more stats. Breakpoints use the standard human form. Skill trees show hard points only.</p>
    <p>Live auras, skill passives, temporary buffs, conditional and set bonuses, Voices effects and mercenary effects are excluded. Older item IDs and artwork can differ.</p>
    <p>Base attributes at save</p>` +
      ['Strength', 'Energy', 'Dexterity', 'Vitality'].map((k, i) => row(k, build.stats[i] || 0)).join(''),
  )
}
$('#notes').onclick = notes
$('#open').onclick = () => {
  dialog(
    title('Import Save') +
      `<p>Choose a Sanctuary of Exile .d2s character or drop it anywhere on this page.</p>
    <button class="gold wide" id="choose">Choose .d2s file</button>
    <p>Your file stays on this device. Importing replaces the current view. Sharing includes the character name, stats, skills, both weapon sets and inventory.</p>`,
  )
  $('#choose').onclick = () => $('#file').click()
}
async function load(file) {
  if (!file) return
  modal.close()
  const token = ++revision
  try {
    if (file.size > 2097152) throw new Error('Save exceeds 2 MB.')
    const a = parseSave(new Uint8Array(await file.arrayBuffer()))
    if (token !== revision) return
    show(a)
    history.replaceState(null, '', location.pathname)
    window.scrollTo(0, 0)
  } catch (e) {
    message('Import failed. ' + e.message)
  }
}
$('#file').onchange = (e) => {
  load(e.target.files[0])
  e.target.value = ''
}
window.addEventListener('dragover', (e) => {
  e.preventDefault()
  $('#drop').hidden = false
})
window.addEventListener('dragleave', (e) => {
  if (!e.relatedTarget) $('#drop').hidden = true
})
window.addEventListener('drop', (e) => {
  e.preventDefault()
  $('#drop').hidden = true
  load(e.dataTransfer.files[0])
})
const discordLimit = 2000
const linkService = document.querySelector('meta[name="armory-links"]')?.content
function shareDialog(hash) {
  const full = location.origin + location.pathname + hash
  const canShorten = linkService && hash.length <= 8192
  dialog(
    title('Share Build') +
      `<p>Anyone with the link can see ${esc(build.name)}’s stats, skills, gear and inventory. Your save file, stash and cube contents stay private.</p>
      <input id="url" aria-label="Build URL" readonly>
      <button id="copy" class="wide gold">Copy Link</button>
      <p role="status" id="copyStatus"></p>
      <button id="saveLink" class="wide" hidden>Save Link as .txt</button>
      ${canShorten ? `<button id="shorten" class="wide">Create Short Link</button>
        <p id="storageNotice">Creating a short link stores this build on Cloudflare with no expiry. Copy the full link above to share without uploading.</p>` : ''}`,
  )
  const input = $('#url')
  const copy = $('#copy')
  const status = $('#copyStatus')
  const save = $('#saveLink')
  const shorten = $('#shorten')
  const notice = $('#storageNotice')
  const filename = 'SoE-Armory-' + build.name + '.txt'
  let short
  function display(url) {
    input.value = url
    input.scrollLeft = 0
    const compact = url !== full
    const remaining = discordLimit - url.length
    copy.textContent = compact ? 'Copy Short Link' : 'Copy Link'
    status.textContent = remaining >= 0
      ? `${num(url.length)} characters · ${num(remaining)} left in a Discord message`
      : 'This link exceeds Discord’s 2,000-character limit. You can attach it as a text file.'
    save.hidden = remaining >= 0
    if (shorten && short) {
      shorten.textContent = compact ? 'Show Full Link' : 'Show Short Link'
      notice.textContent = 'This snapshot is stored on Cloudflare. Anyone with the short link can open it.'
    }
  }
  display(full)
  input.onclick = () => input.select()
  save.onclick = () => {
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([full], { type: 'text/plain' }))
    link.download = filename
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 30000)
  }
  copy.onclick = async () => {
    const url = input.value
    try {
      await navigator.clipboard.writeText(url)
      if (input.value === url) copy.textContent = 'Link Copied'
    } catch {
      input.select()
      status.textContent = 'Copy the selected link using your device’s Copy command.'
    }
  }
  if (!shorten) return
  shorten.onclick = async () => {
    if (short) return display(input.value === full ? short : full)
    shorten.disabled = true
    shorten.textContent = 'Creating Link…'
    try {
      const response = await fetch(linkService + '/builds', {
        method: 'POST',
        body: hash,
        credentials: 'omit',
        redirect: 'error',
        signal: AbortSignal.timeout(10000),
      })
      if (response.status === 429) {
        status.textContent = 'Please wait a minute or copy the full link now.'
        return
      }
      if (!response.ok) throw new Error()
      const { code } = await response.json()
      if (typeof code !== 'string' || !/^[a-f0-9]{20}$/.test(code)) throw new Error()
      short = linkService + '/' + code
      display(short)
    } catch {
      status.textContent = 'Short links are unavailable. You can still copy the full link.'
    } finally {
      shorten.disabled = false
      if (!short) shorten.textContent = 'Retry Short Link'
    }
  }
}
$('#share').onclick = async () => {
  if (!build) return
  const token = revision
  try {
    const hash = await encode(build)
    if (token === revision) shareDialog(hash)
  } catch {
    message('Could not generate the link. Try a current browser with compression support.')
  }
}
async function route() {
  const token = ++revision
  modal.close()
  if (!location.hash) {
    show(example, true)
    return
  }
  try {
    const a = await decode(location.hash)
    if (token === revision) show(a)
  } catch {
    if (token === revision) {
      show(example, true)
      message('This build link is invalid or incomplete. Showing the example instead.')
    }
  }
}
document.querySelectorAll('.mobile a').forEach(
  (a) =>
    (a.onclick = (e) => {
      e.preventDefault()
      $(a.hash).scrollIntoView()
    }),
)
window.addEventListener('hashchange', route)
route()
