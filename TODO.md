# Midnight UI — TODO / component roadmap

Backlog of components we don't have yet, identified by comparing against
[vanilla-ui-kit/components](https://github.com/vanilla-ui-kit/components)
(21 components) on 2026-12-26. Work through the phases top to bottom;
check items off as they land.

## Guidelines for every new component

- [ ] Midnight tokens only (`--m-*` variables, no hardcoded values)
- [ ] Follows the shared size scale (xs / sm / md / lg) where applicable
- [ ] Showcase entry in `index.html`
- [ ] Studio support: preview + inspector properties in `studio.html` / `js/studio.js`
- [ ] Keyboard accessible (focus states, arrow keys where applicable) + ARIA roles

## Phase 1 — CSS-only / small JS (quick wins)

- [ ] **Empty state** — placeholder for "nothing here" (icon, title, hint, action)
- [ ] **Segmented control** — one-of-several options in a connected pill row (e.g. preview backdrop, view mode)
- [ ] **Pagination** — page numbers + prev/next
- [ ] **Skeleton loaders** — shimmering placeholder blocks (complements existing progress/spinner)
- [ ] **Slider** — styled range input, single thumb first (dual-thumb later)
- [ ] **Tabs** — tab bar + panels

## Phase 2 — Overlays (shared positioning/focus logic, build once)

- [ ] **Tooltip / popover**
- [ ] **Menu** — dropdown & context menus
- [ ] **Popconfirm** — inline "are you sure?" anchored to a button
- [ ] **Modal / dialog** — alert, confirm, prompt variants
- [ ] **Drawer** — side sheets

## Phase 3 — Form inputs

- [ ] **Number / currency input** — stepper with −/+ buttons
- [ ] **Rating** — stars/hearts with half-step support
- [ ] **Autocomplete / typeahead**
- [ ] **Custom Select / combobox** — search, multiple, groups (upgrade path from native `<select>`)
- [ ] **Phone input** — country flags, formatting, validation
- [ ] **Date picker** — single, range, multi-pane, presets

## Phase 4 — Specialized

- [ ] **Command palette** (Ctrl/⌘+K)
- [ ] **Upload / dropzone** — drag & drop file upload
- [ ] **Form validation engine** — reactive validation on top of basic form fields

## Enhancements to existing components

- [ ] **Toast** — typed variants (success/error/warning), actions, queueing, dismiss button
- [ ] **Progress** — indeterminate state, striped/variant bars
- [ ] **Select (native)** — only until Phase 3 custom Select replaces/supplements it
