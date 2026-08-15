# Omasticky

Markdown sticky notes pinned to the Omarchy desktop.

![Omasticky notes on the desktop](docs/screenshot.png)

Each note is its own layer-shell window sitting *under* your normal windows —
on the desktop, not in an app you have to launch.

## Install

```bash
omarchy plugin add https://github.com/huligabuliga/Omasticky.git --enable
omarchy-restart-shell
```

That registers the service (the notes). For the bar icon, add the widget from
the bar customization UI, or put `{ "id": "io.github.huligabuliga.omasticky" }`
in a `bar.layout` section of `~/.config/omarchy/shell.json`.

## Use

| | |
|---|---|
| Board menu | Click the bar icon |
| New note | **New**, or `+` in a note header |
| Hide / show all | **Hide**, or right click the bar icon |
| Cheat sheet | **Help** — drops a note listing the syntax |
| Edit | Click the note body |
| Render | Click away, or `Esc` |
| Tick a box | Click ☐ / ☑ |
| Move | Drag the header |
| Move to another monitor | `◀` / `▶` — shown only when there's a screen that side |
| Resize | Drag the corner grip |
| Colour | `●` cycles yellow → green → pink → purple → blue → gray → charcoal |
| Delete | `✕` — twice within 3s if the note has text |

## Markdown

Bodies are CommonMark, rendered by Qt: headings, **bold**, *italic*, `code`,
quotes, tables, lists, links.

Checklists are `- [ ]` / `- [x]`, and ticking a box in the rendered view
rewrites the markdown underneath.

```markdown
# Groceries

Run **before** noon, see [the list](https://example.com).

- [x] milk
- [ ] oat flour
```

Only `http`, `https`, `mailto` and `file` links open.

## Storage

`~/.local/state/omarchy/omasticky.json`, written 400ms after the last edit.
Edit it with the shell stopped — the plugin owns the file while running.

Notes stay put across restarts. One whose monitor is gone falls back to the
first.

## Hyprland

Surfaces use the namespace `omasticky-note`:

```
layerrule = ignorezero, omasticky-note
layerrule = blur, omasticky-note
```

## Known limits

- Dragging a note *across* a monitor edge is unreliable: a layer surface
  belongs to one output, so the card is clipped at the edge while it crosses
  and only lands on release. Use the `◀` / `▶` arrows instead.
- Where two notes overlap, the newer one takes the click.
- Notes keep compositor keyboard focus after `Esc` until you click elsewhere.

## Development

```bash
node test.mjs                              # markdown transform round-trip
omarchy plugin validate .
omarchy-shell shell rescanPlugins          # reload without restarting
```

## License

MIT
