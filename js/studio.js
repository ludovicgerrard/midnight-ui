/* Midnight UI Studio — schema-driven theme editor.
   Edits CSS-variable tokens (see DEFAULTS/SCHEMA) and applies them live to
   midnight-ui.css components. Persists to localStorage; exports a CSS
   override file or theme JSON. No dependencies. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var clone = function (o) { return JSON.parse(JSON.stringify(o)); };

  /* ---------------- token defaults & presets ---------------- */
  var DEFAULTS = {
    bg: "#0b0f19", panelRgb: "255 255 255", panelOpacity: 0.045,
    borderRgb: "255 255 255", borderOpacity: 0.09,
    inputRgb: "0 0 0", inputOpacity: 0.28,
    text: "#e6eaf5", muted: "#8b94a9", faint: "#5b657d", panelSolid: "#121826",
    a1: "#6366f1", a2: "#22d3ee", ok: "#34d399", warn: "#fbbf24", err: "#f87171",
    radius: 16, radiusSm: 10, cardPad: 24,
    inputPadX: 13, progressH: 10, rangeH: 6, skeletonOpacity: 1, blur: 10,
    glowA1: 0.25, glowA2: 0.16, fontScale: 1, motion: 1
  };
  var DENSITY = { compact: 0.78, comfortable: 1, spacious: 1.25 };

  function preset(name, overrides, buttonStyle, density) {
    return {
      name: name, buttonStyle: buttonStyle || "gradient", density: density || "comfortable", componentSize: "md",
      values: Object.assign({}, DEFAULTS, overrides || {})
    };
  }
  var PRESETS = {
    midnight: preset("Midnight"),
    copper: preset("Copper", {
      bg: "#17100b", panelSolid: "#241a12", text: "#f7ead9", muted: "#b8a08e", faint: "#7d6a58",
      a1: "#d97706", a2: "#fbbf24", glowA1: 0.22, glowA2: 0.12
    }),
    forest: preset("Forest", {
      bg: "#07120d", panelSolid: "#0e1f16", text: "#e2f2e7", muted: "#8fb3a0", faint: "#5c7a68",
      a1: "#059669", a2: "#2dd4bf", glowA1: 0.2, glowA2: 0.14
    }),
    rose: preset("Rose", {
      bg: "#160a12", panelSolid: "#22101c", text: "#fbe9f3", muted: "#c08da9", faint: "#7d5a6d",
      a1: "#e11d48", a2: "#f472b6", glowA1: 0.22, glowA2: 0.13
    }),
    mono: preset("Mono", {
      bg: "#0a0a0a", panelSolid: "#171717", text: "#fafafa", muted: "#a3a3a3", faint: "#737373",
      a1: "#525252", a2: "#e5e5e5", ok: "#e5e5e5", warn: "#a3a3a3", err: "#fbbf24", glowA1: 0.1, glowA2: 0.06
    }, "solid")
  };

  /* ---------------- property schema (drives the inspector) ---------------- */
  /* type: color | rgb (triplet token) | range | rootselect (data-attr/density) */
  var GROUPS = [
    { id: "colors", label: "Colors & surfaces", props: [
      { k: "bg", label: "App background", type: "color", css: "--m-bg" },
      { k: "panelSolid", label: "Solid surface (toasts, menus)", type: "color", css: "--m-panel-solid" },
      { k: "panelRgb", label: "Card surface tint", type: "rgb", css: "--m-panel-rgb" },
      { k: "panelOpacity", label: "Card opacity", type: "range", css: "--m-panel-opacity", min: 0, max: 0.4, step: 0.005, pct: true },
      { k: "borderRgb", label: "Border tint", type: "rgb", css: "--m-border-rgb" },
      { k: "borderOpacity", label: "Border opacity", type: "range", css: "--m-border-opacity", min: 0, max: 0.5, step: 0.005, pct: true },
      { k: "inputRgb", label: "Input tint", type: "rgb", css: "--m-input-rgb" },
      { k: "inputOpacity", label: "Input opacity", type: "range", css: "--m-input-opacity", min: 0, max: 0.7, step: 0.01, pct: true },
      { k: "text", label: "Text", type: "color", css: "--m-text" },
      { k: "muted", label: "Muted text", type: "color", css: "--m-muted" },
      { k: "faint", label: "Faint text", type: "color", css: "--m-faint" }
    ]},
    { id: "accents", label: "Accents & status", props: [
      { k: "a1", label: "Accent gradient start", type: "color", css: "--m-a1" },
      { k: "a2", label: "Accent gradient end / focus", type: "color", css: "--m-a2" },
      { k: "ok", label: "Success", type: "color", css: "--m-ok" },
      { k: "warn", label: "Warning", type: "color", css: "--m-warn" },
      { k: "err", label: "Error", type: "color", css: "--m-err" }
    ]},
    { id: "shape", label: "Shape & spacing", props: [
      { k: "radius", label: "Card corner radius", type: "range", css: "--m-radius", min: 0, max: 32, step: 1, unit: "px" },
      { k: "radiusSm", label: "Small corner radius", type: "range", css: "--m-radius-sm", min: 0, max: 24, step: 1, unit: "px" },
      { k: "cardPad", label: "Card padding", type: "range", css: "--m-card-pad", min: 8, max: 48, step: 1, unit: "px" },
      { k: "inputPadX", label: "Input padding X (all sizes)", type: "range", css: "--m-input-pad-x", min: 6, max: 32, step: 1, unit: "px" },
      { k: "progressH", label: "Progress height", type: "range", css: "--m-progress-h", min: 4, max: 24, step: 1, unit: "px" },
      { k: "rangeH", label: "Slider track height", type: "range", css: "--m-range-h", min: 2, max: 16, step: 1, unit: "px" },
      { k: "skeletonOpacity", label: "Skeleton opacity", type: "range", css: "--m-skeleton-opacity", min: 0.3, max: 1, step: 0.01, pct: true },
      { k: "blur", label: "Glass blur", type: "range", css: "--m-blur", min: 0, max: 24, step: 1, unit: "px" },
      { k: "glowA1", label: "Ambient glow strength (start)", type: "range", css: "--m-glow-a1", min: 0, max: 0.5, step: 0.01, pct: true },
      { k: "glowA2", label: "Ambient glow strength (end)", type: "range", css: "--m-glow-a2", min: 0, max: 0.5, step: 0.01, pct: true }
    ]},
    { id: "type", label: "Typography & motion", props: [
      { k: "fontScale", label: "Font scale", type: "range", css: "--m-font-scale", min: 0.8, max: 1.25, step: 0.01, factor: true },
      { k: "motion", label: "Animation speed", type: "range", css: "--m-motion", min: 0.2, max: 2.5, step: 0.1, factor: true }
    ]},
    { id: "base", label: "Base structure", props: [
      { k: "__btn", label: "Button style", type: "rootselect", options: ["gradient", "solid", "outline"] },
      { k: "__density", label: "Density", type: "rootselect", options: ["compact", "comfortable", "spacious"] },
      { k: "__size", label: "Component size (buttons, switch, inputs, segmented, pagination, slider)", type: "rootselect", options: ["xs", "sm", "md", "lg"] }
    ]}
  ];
  var PROP = {};
  GROUPS.forEach(function (g) { g.props.forEach(function (p) { PROP[p.k] = p; }); });

  /* ---------------- color helpers ---------------- */
  function hexToTriplet(hex) {
    var n = parseInt(String(hex).replace("#", ""), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255].join(" ");
  }
  function tripletToHex(trip) {
    return "#" + String(trip).split(" ").map(function (v) {
      return Math.max(0, Math.min(255, Number(v) || 0)).toString(16).padStart(2, "0");
    }).join("");
  }
  function luminance(hex) {
    var rgb = hexToTriplet(hex).split(" ").map(Number);
    var f = rgb.map(function (v) {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2];
  }
  function contrast(a, b) {
    var l1 = luminance(a), l2 = luminance(b);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }

  /* ---------------- state ---------------- */
  var LS_CURRENT = "midnight-studio:current", LS_CUSTOMS = "midnight-studio:customs";
  var state = loadCurrent();
  var customs = loadCustoms();
  var activeGroup = "colors";
  var undoStack = [], redoStack = [], pendingSnapshot = null;

  function sanitize(obj) {
    var out = preset("Imported");
    if (!obj || typeof obj !== "object") return out;
    if (typeof obj.name === "string" && obj.name) out.name = obj.name;
    if (obj.buttonStyle && PROP.__btn.options.indexOf(obj.buttonStyle) >= 0) out.buttonStyle = obj.buttonStyle;
    if (obj.density && PROP.__density.options.indexOf(obj.density) >= 0) out.density = obj.density;
    if (obj.componentSize && PROP.__size.options.indexOf(obj.componentSize) >= 0) out.componentSize = obj.componentSize;
    var vals = obj.values || obj; /* accept flat token maps too */
    Object.keys(DEFAULTS).forEach(function (k) {
      if (vals[k] === undefined) return;
      out.values[k] = typeof DEFAULTS[k] === "number" ? Number(vals[k]) : String(vals[k]);
    });
    return out;
  }
  function loadCurrent() {
    try { var raw = localStorage.getItem(LS_CURRENT); if (raw) return sanitize(JSON.parse(raw)); } catch (e) {}
    return clone(PRESETS.midnight);
  }
  function loadCustoms() {
    try { var a = JSON.parse(localStorage.getItem(LS_CUSTOMS) || "[]"); return Array.isArray(a) ? a.map(sanitize) : []; } catch (e) { return []; }
  }
  function persist() {
    try {
      localStorage.setItem(LS_CURRENT, JSON.stringify(state));
      localStorage.setItem(LS_CUSTOMS, JSON.stringify(customs));
    } catch (e) {}
    var el = $("saveState");
    if (el) el.textContent = "Saved locally";
  }
  function snap() { return clone(state); }
  function pushHistory() {
    if (!pendingSnapshot) return;
    undoStack.push(pendingSnapshot);
    if (undoStack.length > 100) undoStack.shift();
    redoStack = [];
    pendingSnapshot = null;
    updateUndoButtons();
  }
  function capturePending() { if (!pendingSnapshot) pendingSnapshot = snap(); }
  function updateUndoButtons() {
    $("undoBtn").disabled = !undoStack.length;
    $("redoBtn").disabled = !redoStack.length;
  }
  function restore(s) {
    state = sanitize(s);
    applyTheme(); renderAll();
  }
  function undo() { if (!undoStack.length) return; redoStack.push(snap()); restore(undoStack.pop()); updateUndoButtons(); persist(); }
  function redo() { if (!redoStack.length) return; undoStack.push(snap()); restore(redoStack.pop()); updateUndoButtons(); persist(); }

  /* ---------------- apply to document ---------------- */
  function cssValue(p, v) { return p.type === "range" ? String(v) + (p.unit || "") : String(v); }
  function applyTheme() {
    var root = document.documentElement;
    Object.keys(PROP).forEach(function (k) {
      var p = PROP[k];
      if (p.type === "rootselect") return;
      root.style.setProperty(p.css, cssValue(p, state.values[k]));
    });
    /* derived rgb triplets used by ghost/alert/focus styles */
    ["a2", "ok", "warn", "err"].forEach(function (k) {
      root.style.setProperty("--m-" + k + "-rgb", hexToTriplet(state.values[k]));
    });
    root.style.setProperty("--m-density", String(DENSITY[state.density] || 1));
    root.dataset.btnStyle = state.buttonStyle;
    root.dataset.componentSize = state.componentSize || "md";
  }

  /* ---------------- inspector (schema-driven) ---------------- */
  function getValue(k) {
    if (k === "__btn") return state.buttonStyle;
    if (k === "__density") return state.density;
    if (k === "__size") return state.componentSize || "md";
    return state.values[k];
  }
  function setValue(k, v) {
    if (k === "__btn") state.buttonStyle = v;
    else if (k === "__density") state.density = v;
    else if (k === "__size") state.componentSize = v;
    else state.values[k] = v;
    applyTheme(); renderContrast(); markModified(); persist();
  }
  function formatVal(p, v) {
    if (p.pct) return Math.round(Number(v) * 100) + "%";
    if (p.factor) return Number(v).toFixed(2).replace(/\.?0+$/, "") + "×";
    return String(v) + (p.unit || "");
  }
  function renderGroups() {
    var list = $("groupList");
    list.innerHTML = "";
    GROUPS.forEach(function (g) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "group-btn" + (g.id === activeGroup ? " active" : "");
      b.textContent = g.label;
      b.addEventListener("click", function () { activeGroup = g.id; renderGroups(); renderInspector(); });
      list.appendChild(b);
    });
  }
  function renderInspector() {
    var group = GROUPS.filter(function (g) { return g.id === activeGroup; })[0];
    $("inspectorTitle").textContent = group.label;
    var box = $("inspector");
    box.innerHTML = "";
    group.props.forEach(function (p) {
      var row = document.createElement("div");
      row.className = "prop-row";
      var lab = document.createElement("label");
      lab.textContent = p.label;
      var val = document.createElement("span");
      val.className = "val";
      row.appendChild(lab); row.insertBefore(val, lab);
      var gesture = function (el) {
        el.addEventListener("pointerdown", capturePending);
        el.addEventListener("focus", capturePending);
        el.addEventListener("change", pushHistory);
        el.addEventListener("keydown", capturePending);
      };
      if (p.type === "color" || p.type === "rgb") {
        var c = document.createElement("input");
        c.type = "color";
        c.value = p.type === "rgb" ? tripletToHex(getValue(p.k)) : getValue(p.k);
        val.textContent = c.value;
        gesture(c);
        c.addEventListener("input", function () {
          val.textContent = c.value === tripletToHex(getValue(p.k)) ? c.value : c.value;
          setValue(p.k, p.type === "rgb" ? hexToTriplet(c.value) : c.value);
          val.textContent = p.type === "rgb" ? state.values[p.k] : c.value;
        });
        row.appendChild(c);
      } else if (p.type === "range") {
        var r = document.createElement("input");
        r.type = "range"; r.min = p.min; r.max = p.max; r.step = p.step; r.value = getValue(p.k);
        val.textContent = formatVal(p, getValue(p.k));
        gesture(r);
        r.addEventListener("input", function () {
          var v = Number(r.value);
          val.textContent = formatVal(p, v);
          setValue(p.k, v);
        });
        row.appendChild(r);
      } else if (p.type === "rootselect") {
        var s = document.createElement("select");
        s.className = "m-select";
        p.options.forEach(function (o) {
          var opt = document.createElement("option");
          opt.value = o; opt.textContent = o;
          s.appendChild(opt);
        });
        s.value = getValue(p.k);
        gesture(s);
        s.addEventListener("change", function () { setValue(p.k, s.value); });
        row.appendChild(s);
      }
      box.appendChild(row);
    });
  }

  /* ---------------- contrast ---------------- */
  function renderContrast() {
    var v = state.values;
    var pairs = [
      ["Text / background", v.text, v.bg, 4.5],
      ["Muted / background", v.muted, v.bg, 4.5],
      ["Text / surface", v.text, v.panelSolid, 4.5],
      ["Accent-2 / background", v.a2, v.bg, 3],
      ["Success / background", v.ok, v.bg, 3],
      ["Warning / background", v.warn, v.bg, 3]
    ];
    var box = $("contrastList");
    box.innerHTML = "";
    pairs.forEach(function (pair) {
      var ratio = contrast(pair[1], pair[2]);
      var ok = ratio >= pair[3];
      var d = document.createElement("div");
      d.className = "contrast-item";
      var name = document.createElement("span");
      name.textContent = pair[0];
      var pill = document.createElement("span");
      pill.className = "m-pill " + (ok ? "m-pill--ok" : "m-pill--warn");
      pill.textContent = ratio.toFixed(1) + ":1";
      d.appendChild(name); d.appendChild(pill);
      box.appendChild(d);
    });
  }

  /* ---------------- presets ---------------- */
  function sameState(a, b) { return JSON.stringify(a.values) === JSON.stringify(b.values) && a.buttonStyle === b.buttonStyle && a.density === b.density && (a.componentSize || "md") === (b.componentSize || "md"); }
  function refreshPresetSelect() {
    var sel = $("presetSelect");
    var prev = sel.value;
    sel.innerHTML = "";
    Object.keys(PRESETS).forEach(function (key) {
      var o = document.createElement("option");
      o.value = "preset:" + key; o.textContent = PRESETS[key].name;
      sel.appendChild(o);
    });
    customs.forEach(function (c, i) {
      var o = document.createElement("option");
      o.value = "custom:" + i; o.textContent = c.name;
      sel.appendChild(o);
    });
    var mod = document.createElement("option");
    mod.value = "__modified"; mod.textContent = "Modified — " + state.name;
    sel.appendChild(mod);
    var matched = null;
    Object.keys(PRESETS).forEach(function (k) { if (sameState(state, PRESETS[k])) matched = "preset:" + k; });
    customs.forEach(function (c, i) { if (sameState(state, c)) matched = "custom:" + i; });
    sel.value = matched || "__modified";
    if (!matched && prev === "__modified") sel.value = "__modified";
  }
  function markModified() { refreshPresetSelect(); $("themeName").value = state.name; }

  /* ---------------- export / import ---------------- */
  function download(filename, text, type) {
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: type }));
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 500);
  }
  function slug(s) { return String(s || "theme").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "theme"; }
  function exportCss() {
    var lines = [
      "/* Midnight UI theme: " + state.name + " — generated by studio.html, " + new Date().toISOString() + " */",
      "/* Include AFTER midnight-ui.css. Requires data-btn-style support rule below if not gradient. */",
      ":root {"
    ];
    GROUPS.forEach(function (g) {
      g.props.forEach(function (p) {
        if (p.type === "rootselect") return;
        lines.push("  " + p.css + ": " + cssValue(p, state.values[p.k]) + ";");
      });
    });
    ["a2", "ok", "warn", "err"].forEach(function (k) {
      lines.push("  --m-" + k + "-rgb: " + hexToTriplet(state.values[k]) + ";");
    });
    lines.push("  --m-density: " + (DENSITY[state.density] || 1) + ";");
    lines.push("}");
    if (state.buttonStyle === "solid") lines.push(':root[data-btn-style="solid"] .m-btn { background: var(--m-a1); }');
    if (state.buttonStyle === "outline") lines.push(':root[data-btn-style="outline"] .m-btn { background: transparent; border: 1px solid var(--m-a2); color: var(--m-a2); box-shadow: none; }');
    if (state.buttonStyle !== "gradient") lines.push("/* also set data-btn-style=\"" + state.buttonStyle + "\" on <html> */");
    var sz = state.componentSize || "md";
    var SIZE_CSS = {
      xs: ["padding: calc(4px * var(--m-density)) 10px; font-size: calc(12px * var(--m-font-scale)); border-radius: var(--m-radius-sm);", "--m-sw-w: 28px; --m-sw-h: 16px; --m-sw-knob: 10px; --m-sw-inset: 3px;", "padding: calc(5px * var(--m-density)) calc(var(--m-input-pad-x) * 0.69); font-size: calc(12px * var(--m-font-scale));"],
      sm: ["padding: calc(7px * var(--m-density)) 14px; font-size: calc(13px * var(--m-font-scale)); border-radius: var(--m-radius-sm);", "--m-sw-w: 36px; --m-sw-h: 20px; --m-sw-knob: 14px; --m-sw-inset: 3px;", "padding: calc(7px * var(--m-density)) calc(var(--m-input-pad-x) * 0.92); font-size: calc(13px * var(--m-font-scale));"],
      lg: ["padding: calc(16px * var(--m-density)) 32px; font-size: calc(17px * var(--m-font-scale)); border-radius: calc(var(--m-radius-sm) + 2px);", "--m-sw-w: 52px; --m-sw-h: 28px; --m-sw-knob: 22px; --m-sw-inset: 3px;", "padding: calc(14px * var(--m-density)) calc(var(--m-input-pad-x) * 1.23); font-size: calc(17px * var(--m-font-scale));"]
    };
    if (SIZE_CSS[sz]) {
      lines.push(':root[data-component-size="' + sz + '"] .m-btn { ' + SIZE_CSS[sz][0] + " }");
      lines.push(':root[data-component-size="' + sz + '"] .m-switch { ' + SIZE_CSS[sz][1] + " }");
      lines.push(':root[data-component-size="' + sz + '"] .m-input, :root[data-component-size="' + sz + '"] .m-select, :root[data-component-size="' + sz + '"] .m-textarea { ' + SIZE_CSS[sz][2] + " }");
      lines.push(':root[data-component-size="' + sz + '"] .m-textarea { min-height: ' + { xs: "56px", sm: "68px", lg: "108px" }[sz] + "; }");
      lines.push("/* also set data-component-size=\"" + sz + "\" on <html> */");
    }
    return lines.join("\n") + "\n";
  }
  function exportJson() {
    return JSON.stringify({ app: "midnight-ui-theme", version: 1, name: state.name, buttonStyle: state.buttonStyle, density: state.density, componentSize: state.componentSize || "md", values: state.values }, null, 2) + "\n";
  }

  /* ---------------- wiring ---------------- */
  function renderAll() {
    renderGroups(); renderInspector(); renderContrast(); refreshPresetSelect();
    $("themeName").value = state.name;
    updateUndoButtons();
  }

  function init() {
    document.querySelectorAll("[data-bg]").forEach(function (b) {
      b.addEventListener("click", function () {
        var area = $("previewArea"), mode = b.getAttribute("data-bg");
        area.classList.toggle("checker", mode === "checker");
        area.style.background = mode === "solid" ? "var(--m-panel-solid)" : "";
      });
    });
    document.querySelectorAll("[data-group]").forEach(function (el) {
      el.addEventListener("click", function (ev) {
        if (ev.target.closest("input,select,textarea,button:not(.m-btn)")) return;
        activeGroup = el.getAttribute("data-group");
        renderGroups(); renderInspector();
      });
    });
    $("runPreviewProg").addEventListener("click", function () {
      window.MidnightUI.animateProgress($("previewProg"));
    });

    $("presetSelect").addEventListener("change", function () {
      var v = this.value;
      if (v.indexOf("preset:") === 0) { capturePending(); restore(PRESETS[v.slice(7)]); }
      else if (v.indexOf("custom:") === 0) { capturePending(); restore(customs[Number(v.slice(7))]); }
      else return;
      pushHistory(); persist();
    });
    $("saveAsBtn").addEventListener("click", function () {
      var name = prompt("Theme name:", state.name);
      if (!name) return;
      capturePending();
      state.name = name;
      customs.push(snap());
      pushHistory(); persist(); renderAll();
      window.MidnightUI.toast("Theme “" + name + "” saved", "ok");
    });
    $("themeName").addEventListener("focus", capturePending);
    $("themeName").addEventListener("change", function () {
      state.name = this.value.trim() || "Untitled";
      pushHistory(); markModified(); persist();
    });
    $("undoBtn").addEventListener("click", undo);
    $("redoBtn").addEventListener("click", redo);
    $("resetBtn").addEventListener("click", function () {
      capturePending();
      var sel = $("presetSelect").value;
      if (sel.indexOf("preset:") === 0) restore(PRESETS[sel.slice(7)]);
      else if (sel.indexOf("custom:") === 0) restore(customs[Number(sel.slice(7))]);
      else restore(PRESETS.midnight);
      pushHistory(); persist();
    });
    $("exportCssBtn").addEventListener("click", function () {
      download(slug(state.name) + ".css", exportCss(), "text/css");
      window.MidnightUI.toast("Theme CSS exported", "ok");
    });
    $("exportJsonBtn").addEventListener("click", function () {
      download(slug(state.name) + ".json", exportJson(), "application/json");
    });
    $("importFile").addEventListener("change", function () {
      var file = this.files && this.files[0];
      if (!file) return;
      file.text().then(function (text) {
        try {
          capturePending();
          restore(sanitize(JSON.parse(text)));
          pushHistory(); persist();
          window.MidnightUI.toast("Theme imported", "ok");
        } catch (e) {
          window.MidnightUI.toast("Import failed: invalid theme JSON", "err");
        }
      });
      this.value = "";
    });

    applyTheme();
    renderAll();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
