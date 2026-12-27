# Midnight UI — agent guidelines

Read this file instead of `css/midnight-ui.css` / `index.html` / `js/*.js`.
It is the complete API surface. Plain CSS/HTML/JS, no build, no dependencies,
system fonts, offline-friendly. Dark dashboard style, token-driven.

## Files

| File | Role |
| --- | --- |
| `css/midnight-ui.css` | Library: tokens + all components (source of truth) |
| `js/midnight-ui.js` | `window.MidnightUI` — toast, progress animation, `data-*` hooks |
| `index.html` | Showcase/demo of every component |
| `studio.html` + `css/studio.css` + `js/studio.js` | Theme Studio (token editor, presets, export) |
| `TODO.md` | Missing-component backlog (Vanilla UI Kit comparison) |

## Setup

```html
<link rel="stylesheet" href="css/midnight-ui.css">
<body class="m-body"><div class="m-wrap"> … </div>
<script src="js/midnight-ui.js"></script></body>
```

## Tokens (defaults in `:root` of midnight-ui.css)

Override after importing the library (or export from the Studio):

```
--m-bg #0b0f19            --m-panel-solid #121826
--m-panel-rgb 255 255 255 --m-panel-opacity .045      → --m-panel (derived)
--m-border-rgb 255 255 255 --m-border-opacity .09     → --m-border (derived)
--m-input-rgb 0 0 0       --m-input-opacity .28       → --m-input-bg (derived)
--m-text #e6eaf5  --m-muted #8b94a9  --m-faint #5b657d
--m-a1 #6366f1   --m-a2 #22d3ee   (accent gradient start/end)
--m-a2-rgb / --m-ok-rgb / --m-warn-rgb / --m-err-rgb  (from current accents)
--m-ok #34d399   --m-warn #fbbf24   --m-err #f87171
--m-radius 16px  --m-radius-sm 10px  --m-card-pad 24px  --m-blur 10px
--m-density 1  --m-font-scale 1  --m-motion 1   (multipliers)
--m-glow-a1 .25  --m-glow-a2 .16                 (ambient gradient alpha)
--m-btn-pad-y 11px  --m-btn-pad-x 22px           (medium button only)
--m-input-pad-y 11px (medium only)  --m-input-pad-x 13px (ALL sizes, scaled)
--m-progress-h 10px  --m-range-h 6px (slider track)  --m-skeleton-opacity 1
--m-sw-w/h/knob/inset: switch geometry (see Size system)
```

## Size system (buttons + switch + inputs share it)

Steps: `xs | sm | md | lg` (md = default). Per-element classes:
`m-btn--xs/sm/md/lg`, `m-switch--xs/sm/lg`, `m-input--xs/sm/lg`
(same suffix on `.m-select` / `.m-textarea`; Phase-1 controls `.m-segmented--*`,
`.m-pagination--*`, `.m-range--*` read the same scale via `--m-seg-*/--m-pg-*/--m-range-thumb` vars).
Or globally: `data-component-size="xs|sm|lg"` on `<html>` (md = no attr needed).

| Step | Button pad Y/X, font | Switch W×H, knob, inset | Input pad Y, font, textarea min-h |
| --- | --- | --- | --- |
| xs | 4/10px, 12px | 28×16, 10, 3 | 5px, 12px, 56px |
| sm | 7/14px, 13px | 36×20, 14, 3 | 7px, 13px, 68px |
| md | tokens (11/22px), 14.5px | 44×24, 18, 3 | token Y 11px, 14.5px, 84px |
| lg | 16/32px, 17px | 52×28, 22, 3 | 14px, 17px, 108px |

- Input X at every size = `calc(var(--m-input-pad-x) * factor)`, factors: xs .69, sm .92, md 1, lg 1.23.
- Switch travel is derived: `calc(var(--m-sw-w) - var(--m-sw-knob) - 2*var(--m-sw-inset))`. Never hardcode travel.

## Components (class → usage)

**Layout:** `m-body` (body), `m-wrap` (max-width column), `m-header` + `m-logo`
(gradient square, inline SVG play icon) + `m-title` + `m-subtitle` + right-aligned `m-pill`.

**Card:** `.m-card` with `.m-card__title` (small caps + inline SVG icon, stroke `var(--m-a2)`).

**Buttons:** `.m-btn` variants `--ghost` (outline), `--danger`, sizes above, `:disabled` built in.
```html
<button class="m-btn">Primary</button>
<button class="m-btn m-btn--ghost m-btn--sm">Ghost small</button>
<button class="m-btn m-btn--danger" disabled>Danger</button>
```

**Forms:** wrap fields in `.m-field`; label + `.m-input` / `.m-select` / `.m-textarea`;
`.m-row` for side-by-side fields; `.m-hint` for help text.
```html
<div class="m-field"><label>Port</label><input class="m-input" type="number" value="8080"></div>
```

**Switch** (exact structure required — knob is `.m-track::after`):
```html
<label class="m-switch-row"><span>Enabled</span>
  <span class="m-switch m-switch--lg"><input type="checkbox" checked><span class="m-track"></span></span>
</label>
```
Works inside `.m-field` too (specificity fix in CSS).

**Pills:** `.m-pill` + `.m-pill--ok` (has `.m-dot` glow dot) / `--warn` / `--off`.

**Progress:** native element only: `<progress class="m-progress" max="100" value="65">`.

**Spinner:** `<span class="m-spinner"></span>`.

**Alerts:** `.m-alert` + `--ok` / `--err` / `--warn`.

**Tool rows:** `.m-tool` > `.m-tool__name` (name + pill) + `.m-tool__path` (mono path/version) + action button.

**Table:** `.m-table` (thead th uppercase muted).

**Toast (JS):** container auto-created.
```js
MidnightUI.toast("Saved");            // default (cyan edge)
MidnightUI.toast("Saved", "ok");      // ok | err
MidnightUI.animateProgress(barEl, onDone);
```
Declarative hooks: `data-toast data-message="…" data-type="ok"`, `data-progress-run="progress-id"`,
`[data-tabs]`, `[data-pagination="N"]`, `.m-range` (auto-synced). Also exported:
`MidnightUI.initTabs(root)`, `MidnightUI.renderPagination(el, total, current)`, `MidnightUI.syncRange(el)`.

**Segmented:** real radios in labels (arrow keys native). JS inserts a sliding `.m-segmented__thumb`
behind the checked span (`.18s cubic-bezier(.4,0,.2,1)` × `--m-motion`, re-placed on change/resize;
without JS the checked span's own gradient is the fallback). Sizes `--xs/sm/lg` + global.
```html
<div class="m-segmented m-segmented--sm" role="radiogroup" aria-label="View">
  <label><input type="radio" name="v" checked><span>List</span></label>
  <label><input type="radio" name="v"><span>Grid</span></label>
</div>
```

**Pagination:** `<nav class="m-pagination" data-pagination="12" data-current="3">` auto-renders
prev/page/next buttons (1 … window … last, `aria-current="page"`); click re-renders + dispatches
`m-pagination-change` (`detail.page`). Or call `MidnightUI.renderPagination(el, total, current)`.
Sizes `--xs/sm/lg` + global.

**Skeleton:** `.m-skeleton` (`--title/--circle/--btn`), decorative — wrap in `aria-busy="true" aria-hidden="true"`.

**Slider:** `<input type="range" class="m-range">` (+ `--xs/sm/lg`); JS syncs `--m-range-pct` for the fill on load/input (`MidnightUI.syncRange`).

**Tabs:** `[data-tabs]` auto-init — click + ←/→/Home/End, roving tabindex, panels toggled via `hidden`.
JS inserts a sliding `.m-tabs__indicator` underline (same `.18s cubic-bezier(.4,0,.2,1)` × `--m-motion` pattern
as the segmented thumb; selected tab's border-bottom is the no-JS fallback).
```html
<div class="m-tabs" data-tabs>
  <div class="m-tabs__list" role="tablist">
    <button class="m-tabs__tab" role="tab" id="t1" aria-controls="p1" aria-selected="true">One</button>
    … </div>
  <div class="m-tabs__panel" role="tabpanel" id="p1" aria-labelledby="t1" tabindex="0">…</div>
</div>
```

**Empty state:** `.m-empty` (+ `--sm`) > `.m-empty__icon` (svg) + `.m-empty__title` + `.m-empty__hint` + `.m-empty__action`.

**Utilities:** `.m-mono`, `.m-muted`, `.m-hint`, `.m-divider`.

## Studio (studio.html)

- Schema-driven inspector: property definitions live in `GROUPS`/`PROP` in
  `js/studio.js` — to add an editable property, add one schema entry
  (`{k, label, type: color|rgb|range|rootselect, css, min/max/step/unit}`), no new UI code.
- `rootselect` props = `<html>` data attributes: `__btn`→`data-btn-style`
  (gradient|solid|outline), `__density`→`--m-density`, `__size`→`data-component-size`.
- Not editable by design: button padding Y/X (fixed per size step), input padding Y
  (fixed per size; X slider scales all sizes), switch geometry (fixed per size step).
- Presets: built-ins in `PRESETS` + user themes in `localStorage`
  (`midnight-studio:current`, `midnight-studio:customs`). Undo/redo stacks in memory.
- Export CSS = `:root` token overrides (+ derived `--m-*-rgb`, btn-style and
  component-size rules when non-default). Export/Import JSON round-trips
  `{name, buttonStyle, density, componentSize, values}`; flat token maps also import.

## Consuming an exported theme in another app

Studio → Export CSS produces a standalone override file. In any consuming
page: load it **after** `midnight-ui.css`, and if the exported theme chose a
non-default button style/component size, also set the matching attribute on
`<html>` (`data-btn-style`, `data-component-size`) — the exported file
contains those rules plus a comment reminding you. Pages that use their own
class names instead of `m-*` classes will only pick up the token values
(colors, radii, spacing) if their CSS references the `--m-*` variables;
component-size rules target the `m-*` classes specifically.

## Adding a new component (see TODO.md backlog)

1. CSS in `midnight-ui.css` using tokens only — no hardcoded colors/sizes
   (except patterns already tokenized, e.g. switch geometry vars).
2. Follow the size scale if it has a size dimension.
3. Keyboard/ARIA: real elements (`<button>`, `<input>`), visible focus via tokens.
4. Add to `index.html` showcase; add Studio preview + schema props if themeable.
5. Tick it off in `TODO.md`; update this file's catalog.
6. Verify: `node --check js/*.js` and headless-Chrome screenshot of the showcase.
