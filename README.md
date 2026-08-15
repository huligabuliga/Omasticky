# Omasticky

Microsoft-Sticky-Notes-style notes pinned to the Omarchy desktop.

Each note is its own layer-shell window on the **Bottom** layer — above the
wallpaper, below normal windows — so notes live on the desktop instead of in
an app you have to launch.

## Install

```bash
omarchy plugin add https://github.com/huligabuliga/Omasticky.git --enable
omarchy-restart-shell
```

Or locally: copy this folder to `~/.config/omarchy/plugins/io.github.huligabuliga.omasticky/`,
then `omarchy plugin enable io.github.huligabuliga.omasticky && omarchy-restart-shell`.

`enable` registers the service (the notes themselves). The bar icon is a
separate widget — add `{ "id": "io.github.huligabuliga.omasticky" }` to a section of
`bar.layout` in `~/.config/omarchy/shell.json`, or place it from the bar
customization UI.

## Use

| Action | How |
|---|---|
| Open the board menu | Click the note icon in the bar |
| New note | **New** in the menu, or `+` in a note header |
| Hide / show all | **Hide** in the menu, or right click the bar icon |
| Cheat sheet | **Help** in the menu — drops a note listing the markdown syntax |
| Edit | Click the note body — it swaps to the raw markdown |
| Render | Click away, or `Esc` |
| Tick a checkbox | Click ☐ / ☑ in the rendered view |
| Open a link | Click it in the rendered view |
| Move | Drag the header |
| Move to another display | Drag the header across and drop — the note lands on whichever screen the cursor was over |
| Resize | Drag the bottom-right grip |
| Change color | `●` in the header — cycles yellow → green → pink → purple → blue → gray → charcoal |
| Delete | `✕` — a note with text needs a second click within 3s |

## Bar menu

The bar icon opens a popup (the same `Panel` + `KeyboardPanel` the first-party
widgets use) with the note count and three actions — **New**, **Hide**/**Show**,
**Help**. `Enter` adds a note, `Esc` closes.

Right clicking the icon still toggles hide/show without opening the popup, and
the icon dims while the board is hidden.

## Markdown

Note bodies are markdown, rendered by Qt (CommonMark). Headings, **bold**,
*italic*, `code`, blockquotes, tables, ordered and unordered lists, and links
all work.

Checklists are `- [ ]` / `- [x]`. In the rendered view each box is clickable
and rewrites the underlying markdown — `Model.js` turns every task line into a
link tagged with its own source line number, which is what makes the click map
back to the right line without guessing at the rendered layout.

```markdown
# Groceries

Run **before** noon, see [the list](https://example.com).

- [x] milk
- [ ] oat flour
```

`node test.mjs` checks that transform round-trips.

Only `http`, `https`, `mailto` and `file` links open (via `xdg-open`).

Deleting the last note leaves a fresh blank one behind, so there's always a
`+` on the desktop to make the next one.

## Multiple displays

Each note belongs to one screen and stores its position local to that screen's
usable area. Drag a note across a monitor edge and drop it: it hands over to
the screen the cursor is on.

The hand-off happens on release, not mid-drag, because a layer surface belongs
to one output and gets rebuilt when it changes — which would cancel the
pointer grab and drop the note mid-flight. So the note is clipped at the old
screen's edge while you're crossing, then reappears whole on the new one.

Notes stay put across restarts. A note whose screen is gone falls back to the
first one.

## Storage

`~/.local/state/omarchy/omasticky.json`, written 400ms after the last edit.

```jsonc
{
  "version": 1,
  "alwaysOnTop": false,   // true pins notes above normal windows (Top layer)
  "hidden": false,        // mirrors the bar icon's hide toggle
  "notes": [
    { "id": "n1", "text": "…", "x": 80, "y": 80, "w": 260, "h": 240,
      "color": 0, "screen": "" }   // screen: "" = first monitor, else e.g. "DP-1"
  ]
}
```

Edit the file with the shell stopped, or restart the shell after — the plugin
reads it once at startup and owns it from then on.

## Hyprland

The surfaces use namespace `omasticky-note`, so you can style them:

```
layerrule = ignorezero, omasticky-note
layerrule = blur, omasticky-note
```

## Known limits

- Notes on the Bottom layer keep compositor keyboard focus after `Esc` until
  you click elsewhere.
- Each note owns a full-desktop layer surface (masked to the note, so the rest
  is click-through). That's what keeps dragging exact — see the comment above
  `anchors` in `Service.qml` — but it costs one full-size buffer per note,
  ~8MB at 1080p. Dozens of notes would want one shared surface per screen with
  a multi-rect mask instead.
- Where two notes overlap, the one created later takes the click.
- The screen hand-off assumes the bar reserves the same strip on every output
  (it does) and is exact for side-by-side monitors. Stacked monitors can
  misjudge the boundary by the bar's height.

## License

MIT
