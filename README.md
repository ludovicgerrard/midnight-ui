# Midnight UI

A tiny dark-dashboard component library in plain CSS / HTML / JS — no build
step, no dependencies, system fonts only (works fully offline).

> Agents/developers: read [`GUIDELINES.md`](GUIDELINES.md) first — it is the
> complete API reference (tokens, size scale, component catalog, Studio
> schema, theme consumption notes) in one compact file.

A standalone, reusable component library with a visual Theme Studio.

## Quick start

```html
<link rel="stylesheet" href="css/midnight-ui.css">
<body class="m-body">
  <div class="m-wrap"> …components… </div>
  <script src="js/midnight-ui.js"></script>
</body>
```

Open `index.html` in a browser for a live showcase of every component.

## Theme Studio

Open `studio.html` to edit the theme visually — no code editing required:

- **Token inspector** (right pane): colors, surface/border/input opacities,
  accents & status colors, radii, spacing, blur/glow, font scale, motion —
  plus base structure (button style, density, and one **Component size**
  selector `xs/sm/md/lg` that drives buttons, switches and inputs together;
  the preview shows only the selected size). Controls are generated from a
  property schema in `js/studio.js`.
- **Live preview** (center): real components; click one to jump to its
  properties. Preview backdrop can switch theme/checker/surface.
- **Presets:** Midnight, Copper, Forest, Rose, Mono (built in), plus your
  own via *Save as…*. Everything auto-saves to `localStorage`.
- **Undo/redo/reset**, **WCAG contrast** ratios per text pair.
- **Export:** `Export CSS` downloads a small override file — include it
  *after* `midnight-ui.css` and set `data-btn-style` on `<html>` if you
  changed the button style. `Export JSON` / `Import JSON` round-trips the
  full theme (accepts both exported JSON and flat token maps).

The base stylesheet (`css/midnight-ui.css`) only contains token defaults —
every visual value is a `--m-*` variable, so Studio-exported themes layer
cleanly on top without modifying the library.

## Components

| Class | Purpose |
| --- | --- |
| `m-body`, `m-wrap` | Dark ambient page background + centered column layout |
| `m-header`, `m-logo`, `m-title`, `m-subtitle` | App header with gradient logo mark |
| `m-card`, `m-card__title` | Frosted-glass panel with an icon section heading |
| `m-btn`, `m-btn--ghost`, `m-btn--danger`, `m-btn--sm` | Gradient / outline / danger / small buttons |
| `m-btn--xs/sm/md/lg`, `m-switch--xs/sm/lg`, `m-input--xs/sm/lg` (+ select/textarea) | Shared 4-step size scale (md = default), also selectable globally via `data-component-size` on `<html>`. Switch knob/travel derive from `--m-sw-w/h/knob/inset` via `calc()`, so resizing can't misalign the knob |
| `m-field`, `m-input`, `m-select`, `m-textarea`, `m-row` | Dark form controls with cyan focus rings |
| `m-switch-row`, `m-switch`, `m-track` | Toggle switch (real checkbox underneath) |
| `m-pill`, `m-pill--ok/--warn/--off`, `m-dot` | Status pills with glowing dot |
| `m-progress` | Gradient progress bar |
| `m-tool`, `m-tool__name`, `m-tool__path` | Tool rows: name + status pill + mono path |
| `m-alert--ok/--err/--warn` | Inline alert boxes |
| `m-table` | Compact dark table |
| `m-spinner` | CSS loading spinner |
| `m-segmented` (+ `--xs/sm/lg`) | One-of-several pill row on real radios (native arrow keys, sliding active thumb) |
| `m-pagination` (+ `--xs/sm/lg`) | Page buttons; rendered by `MidnightUI.renderPagination` / `[data-pagination]` |
| `m-skeleton` (+ `--title/--circle/--btn`) | Shimmering loading placeholders |
| `m-range` (+ `--xs/sm/lg`) | Styled native `<input type=range>` with gradient fill |
| `m-tabs`, `m-tabs__tab`, `m-tabs__panel` | Tabs with click + arrow-key support, sliding active underline (`[data-tabs]` auto-init) |
| `m-empty` (+ `--sm`) | "Nothing here" placeholder: icon, title, hint, action |
| `m-hint`, `m-muted`, `m-mono`, `m-divider` | Small utilities |

## JS helpers (`window.MidnightUI`)

```js
MidnightUI.toast("Saved", "ok");          // types: default | ok | err
MidnightUI.animateProgress(barEl, done);  // animates a <progress> to 100%
MidnightUI.renderPagination(navEl, 12, 3); // fires "m-pagination-change" (detail.page)
MidnightUI.initTabs(root);                // [data-tabs] auto-init on load
MidnightUI.syncRange(rangeEl);            // .m-range fill auto-synced on load/input
```

Declarative hooks (no JS writing needed):

```html
<button data-toast data-message="Hello" data-type="ok">Toast me</button>
<button data-progress-run="my-progress">Run progress</button>
<progress class="m-progress" id="my-progress" max="100" value="0" hidden></progress>
```

## Design tokens

Colors/spacing live in `:root` at the top of `css/midnight-ui.css`
(`--m-bg`, `--m-a1`, `--m-a2`, `--m-ok`, …) — override them in your own
stylesheet after the import to retheme (e.g. amber/copper accent).
