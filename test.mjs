// node test-markdown.mjs
import { readFileSync } from "node:fs"
import assert from "node:assert/strict"

const src = readFileSync(new URL("./Model.js", import.meta.url), "utf8")
const { renderMarkdown, toggleTask, screenAt, bounds, relocate, adjacentScreen } = new Function(
  src.replace(".pragma library", "") +
    "\nreturn { renderMarkdown, toggleTask, screenAt, bounds, relocate, adjacentScreen }"
)()

const note = "# List\n\n- [x] milk\n- [ ] eggs\nnot a task\n  2) [ ] nested\n"

// Every task line becomes a link tagged with its own source line number.
assert.equal(
  renderMarkdown(note),
  "# List\n\n- [☑](toggle:2) milk\n- [☐](toggle:3) eggs\nnot a task\n  2) [☐](toggle:5) nested\n"
)

// Those numbers index straight back into the source.
assert.equal(toggleTask(note, 3).split("\n")[3], "- [x] eggs")
assert.equal(toggleTask(note, 2).split("\n")[2], "- [ ] milk")
assert.equal(toggleTask(note, 5).split("\n")[5], "  2) [x] nested")

// Toggling twice is the identity; non-tasks and bad indices are left alone.
assert.equal(toggleTask(toggleTask(note, 3), 3), note)
assert.equal(toggleTask(note, 4), note)
assert.equal(toggleTask(note, 99), note)
assert.equal(toggleTask(note, -1), note)

// Text after the checkbox survives verbatim, brackets included.
assert.equal(renderMarkdown("- [ ] a [b](c) d"), "- [☐](toggle:0) a [b](c) d")

// ---------------------------------------------------------------- screens
// The real layout here: laptop left of the external, both 1920x1080, with a
// 26px bar on each so the usable area is 1920x1054.
const LAPTOP = { name: "eDP-1", x: -64, y: 64, width: 1920, height: 1080 }
const EXTERNAL = { name: "DP-1", x: 1856, y: 64, width: 1920, height: 1080 }
const SCREENS = [LAPTOP, EXTERNAL]
const usable = (s) => ({ x: s.x, y: s.y, usableW: 1920, usableH: 1054 })

assert.equal(screenAt(SCREENS, 500, 500).name, "eDP-1")
assert.equal(screenAt(SCREENS, 2000, 500).name, "DP-1")
assert.equal(screenAt(SCREENS, 1855, 500).name, "eDP-1") // last pixel before the seam
assert.equal(screenAt(SCREENS, 1856, 500).name, "DP-1") // first pixel after it
assert.equal(screenAt(SCREENS, 99999, 500), null)

assert.deepEqual(bounds(SCREENS), { x1: -64, y1: 64, x2: 3776, y2: 1144 })
assert.deepEqual(bounds([]), { x1: 0, y1: 0, x2: 0, y2: 0 })

// Dragged off the laptop's right edge: the note keeps its place on the
// desktop, re-expressed against the external's origin.
// laptop-local 1800 sits at layout 1736, which is 120 left of the external.
assert.deepEqual(
  relocate(1800, 300, 260, 240, usable(LAPTOP), usable(EXTERNAL)),
  { x: 0, y: 300 } // clamped: -120 would hang off the left edge
)
// A note comfortably inside the external converts without clamping.
assert.deepEqual(
  relocate(2200, 300, 260, 240, usable(LAPTOP), usable(EXTERNAL)),
  { x: 280, y: 300 }
)
// And back the other way.
assert.deepEqual(
  relocate(100, 200, 260, 240, usable(EXTERNAL), usable(LAPTOP)),
  { x: 1660, y: 200 }
)
// Same screen in and out is a no-op.
assert.deepEqual(
  relocate(400, 250, 260, 240, usable(LAPTOP), usable(LAPTOP)),
  { x: 400, y: 250 }
)
// A note taller than the screen still lands at the origin, never negative.
assert.deepEqual(
  relocate(0, 0, 4000, 4000, usable(LAPTOP), usable(EXTERNAL)),
  { x: 0, y: 0 }
)

// Arrows only appear where there is actually a screen to move to.
assert.equal(adjacentScreen(SCREENS, LAPTOP, 1).name, "DP-1")
assert.equal(adjacentScreen(SCREENS, LAPTOP, -1), null)
assert.equal(adjacentScreen(SCREENS, EXTERNAL, -1).name, "eDP-1")
assert.equal(adjacentScreen(SCREENS, EXTERNAL, 1), null)
assert.equal(adjacentScreen([LAPTOP], LAPTOP, 1), null)
assert.equal(adjacentScreen(SCREENS, null, 1), null)

// With three in a row, "adjacent" means nearest, not just any on that side.
const FAR = { name: "HDMI-1", x: 3776, y: 64, width: 1920, height: 1080 }
assert.equal(adjacentScreen([LAPTOP, EXTERNAL, FAR], LAPTOP, 1).name, "DP-1")
assert.equal(adjacentScreen([LAPTOP, EXTERNAL, FAR], FAR, -1).name, "DP-1")

// What the ◀ / ▶ buttons do: pick the neighbour, then re-express the position
// on it. Fails if either helper's contract drifts out from under moveToScreen.
function press(screens, from, x, y, dir) {
  const to = adjacentScreen(screens, from, dir)
  if (!to) return null
  return { screen: to.name, ...relocate(x, y, 260, 240, usable(from), usable(to)) }
}
assert.deepEqual(press(SCREENS, LAPTOP, 100, 200, 1), { screen: "DP-1", x: 0, y: 200 })
// Right then left puts it back on the screen it came from.
const there = press(SCREENS, LAPTOP, 400, 250, 1)
assert.deepEqual(press(SCREENS, EXTERNAL, there.x, there.y, -1).screen, "eDP-1")
// At the end of the layout the arrow is a no-op, not a throw.
assert.equal(press(SCREENS, EXTERNAL, 100, 100, 1), null)

console.log("ok")
