// Compact inventory glyphs for items whose original icon is absent from the atlas.
const icons = {
  box: `<path fill="#77522d" d="M4 17 26 5l20 12v23L26 52 4 40Z"/>
    <path fill="#3c2b1d" d="m26 29 20-12v23L26 52Z"/><path fill="#a5783d" d="m4 17 22 12 20-12L26 5Z"/>
    <path d="m9 17 17-9 15 9-15 9Zm0 6 13 7v15L9 38Zm21 7 12-7v15l-12 7Z"/>
    <path stroke-width="2" d="m26 11 8 6-8 6-9-6Zm-11 17 5 9-5 3-4-8Zm21 0-5 9 5 3 4-8Z"/>
    <path fill="#4a2812" d="m26 14 4 3-4 3-4-3Z"/>`,
  key: `<path stroke-width="5" d="M32 20 8 45m6-7 6 6m-2-11 5 5"/><path stroke-width="2" stroke="#67431d" d="M32 20 8 45"/>
    <path fill="#836139" stroke-width="2" d="m30 7 10-2 7 8-2 8-9 6-10-2-5-7 1-7Z"/>
    <circle cx="34" cy="15" r="6" fill="#14100d"/><circle cx="34" cy="15" r="2" fill="#f3c578"/>`,
  rtmo: `<path fill="#9b7a58" d="m4 17 8-10 3 11 7 9 11 3 9-14 3-10 4 14-6 15-12 11-10-2-8-10Z"/>
    <path fill="#e1c794" d="m14 26 1-13 6 14 1-9 5 11 3-9 3 10 5-12-1 16-9 5-9-6Z"/>
    <path stroke="#342718" stroke-width="2" d="m11 27 9 12 10 3 9-7"/>`,
}
icons.imrn = icons.lbox = icons.box
export function glyph(code) {
  if (code === 'isc' || code === 'tsc') return '<span class="scroll"></span>'
  if (!Object.hasOwn(icons, code)) return ''
  return (
    '<svg class="glyph" viewBox="0 0 52 56" fill="none" stroke="#e1bc79" stroke-width="1.25">' +
    icons[code] +
    '</svg>'
  )
}
