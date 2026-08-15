.pragma library

// Qt renders `- [ ]` task items, but only as static glyphs. Swapping them for
// links that carry their own source line number makes them clickable without
// hit-testing the rendered document back to the markdown source.

var TASK = /^(\s*(?:[-*+]|\d+[.)])\s+)\[([ xX])\]/

function renderMarkdown(src) {
  var lines = String(src).split("\n")
  for (var i = 0; i < lines.length; i++) {
    var m = lines[i].match(TASK)
    if (!m) continue
    var box = m[2] === " " ? "☐" : "☑"
    lines[i] = m[1] + "[" + box + "](toggle:" + i + ")" + lines[i].slice(m[0].length)
  }
  return lines.join("\n")
}

// ---------------------------------------------------------------- screens
//
// Note positions are stored per screen, local to that screen's usable area.
// The bar reserves the same strip on every output, so that inset cancels out
// of a screen-to-screen conversion and only the origins matter.

function screenAt(screens, gx, gy) {
  for (var i = 0; i < screens.length; i++) {
    var s = screens[i]
    if (gx >= s.x && gx < s.x + s.width && gy >= s.y && gy < s.y + s.height) return s
  }
  return null
}

function bounds(screens) {
  if (!screens.length) return { x1: 0, y1: 0, x2: 0, y2: 0 }
  var b = { x1: Infinity, y1: Infinity, x2: -Infinity, y2: -Infinity }
  for (var i = 0; i < screens.length; i++) {
    var s = screens[i]
    b.x1 = Math.min(b.x1, s.x)
    b.y1 = Math.min(b.y1, s.y)
    b.x2 = Math.max(b.x2, s.x + s.width)
    b.y2 = Math.max(b.y2, s.y + s.height)
  }
  return b
}

// Nearest screen to the left (dir < 0) or right (dir > 0), or null at the end
// of the layout.
function adjacentScreen(screens, from, dir) {
  if (!from) return null
  var best = null
  for (var i = 0; i < screens.length; i++) {
    var s = screens[i]
    if (s.name === from.name) continue
    if (dir > 0 ? s.x <= from.x : s.x >= from.x) continue
    if (!best || Math.abs(s.x - from.x) < Math.abs(best.x - from.x)) best = s
  }
  return best
}

// Re-express a note's position on `to`, keeping it where it visually sits and
// pulling it fully onto the new screen.
function relocate(lx, ly, w, h, from, to) {
  return {
    x: Math.max(0, Math.min(lx + from.x - to.x, Math.max(0, to.usableW - w))),
    y: Math.max(0, Math.min(ly + from.y - to.y, Math.max(0, to.usableH - h)))
  }
}

function toggleTask(src, lineIndex) {
  var lines = String(src).split("\n")
  if (!(lineIndex >= 0) || lineIndex >= lines.length) return String(src)
  var m = lines[lineIndex].match(TASK)
  if (!m) return String(src)
  lines[lineIndex] = m[1] + "[" + (m[2] === " " ? "x" : " ") + "]" + lines[lineIndex].slice(m[0].length)
  return lines.join("\n")
}
