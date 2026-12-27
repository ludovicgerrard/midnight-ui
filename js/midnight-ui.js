/* Midnight UI helpers — plain JS, no dependencies.
   Usage: MidnightUI.toast("Saved", "ok") and declarative hooks:
   - [data-toast]              click -> toast(data-message, data-type)
   - [data-progress-run="id"]  click -> animate <progress id="id"> 0..100
   - .m-range                  fill synced on input (MidnightUI.syncRange)
   - [data-tabs]               initTabs: click + arrow keys
   - [data-pagination="12"]    renderPagination, fires "m-pagination-change"
*/
(function () {
  "use strict";

  function toast(message, type, timeout) {
    var wrap = document.querySelector(".m-toast-wrap");
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.className = "m-toast-wrap";
      document.body.appendChild(wrap);
    }
    var el = document.createElement("div");
    el.className = "m-toast" + (type ? " m-toast--" + type : "");
    el.textContent = message;
    wrap.appendChild(el);
    setTimeout(function () { el.remove(); }, timeout || 3500);
    return el;
  }

  function animateProgress(bar, done) {
    var pct = 0;
    bar.hidden = false;
    bar.value = 0;
    var timer = setInterval(function () {
      pct += Math.random() * 14 + 4;
      if (pct >= 100) {
        pct = 100;
        clearInterval(timer);
        if (done) done();
      }
      bar.value = Math.round(pct);
    }, 160);
  }

  /* Slider fill: native range value -> --m-range-pct (0–100) used by the CSS track gradient. */
  function syncRange(el) {
    var min = Number(el.min) || 0, max = Number(el.max) || 100;
    var pct = max > min ? ((Number(el.value) - min) / (max - min)) * 100 : 0;
    el.style.setProperty("--m-range-pct", String(Math.max(0, Math.min(100, pct))));
  }

  /* Tabs: [data-tabs] containing [role=tab][aria-controls] buttons and their panels.
     Click + ArrowLeft/Right/Home/End (APG automatic activation, roving tabindex). */
  function initTabs(root) {
    (root || document).querySelectorAll("[data-tabs]").forEach(function (wrap) {
      var tabs = Array.prototype.slice.call(wrap.querySelectorAll('.m-tabs__list [role="tab"]'));
      if (!tabs.length) return;
      function activate(tab, focus) {
        tabs.forEach(function (t) {
          var on = t === tab;
          t.setAttribute("aria-selected", on ? "true" : "false");
          t.tabIndex = on ? 0 : -1;
          var panel = document.getElementById(t.getAttribute("aria-controls"));
          if (panel) panel.hidden = !on;
        });
        if (focus) tab.focus();
      }
      tabs.forEach(function (tab, i) {
        tab.addEventListener("click", function () { activate(tab, false); });
        tab.addEventListener("keydown", function (ev) {
          var next = null;
          if (ev.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
          else if (ev.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
          else if (ev.key === "Home") next = tabs[0];
          else if (ev.key === "End") next = tabs[tabs.length - 1];
          if (next && !next.disabled) { ev.preventDefault(); activate(next, true); }
        });
      });
      var selected = tabs.filter(function (t) { return t.getAttribute("aria-selected") === "true"; })[0] || tabs[0];
      activate(selected, false);
    });
  }

  /* Pagination: renderPagination(nav, totalPages, currentPage) builds prev/page/next
     buttons (1 … window … last). Clicking re-renders and dispatches a bubbling
     "m-pagination-change" CustomEvent with detail.page. Auto-init: [data-pagination="total"] [data-current]. */
  function pageWindow(total, current) {
    var pages = {};
    [1, total, current - 1, current, current + 1].forEach(function (p) {
      if (p >= 1 && p <= total) pages[p] = true;
    });
    return Object.keys(pages).map(Number).sort(function (a, b) { return a - b; });
  }
  function renderPagination(nav, total, current) {
    total = Math.max(1, Number(total) || 1);
    current = Math.max(1, Math.min(total, Number(current) || 1));
    nav.setAttribute("data-current", String(current));
    nav.innerHTML = "";
    function btn(label, page, opts) {
      opts = opts || {};
      var b = document.createElement("button");
      b.type = "button";
      b.className = "m-pagination__btn" + (opts.current ? " m-pagination__btn--current" : "");
      b.textContent = label;
      if (opts.label) b.setAttribute("aria-label", opts.label);
      if (opts.current) b.setAttribute("aria-current", "page");
      if (opts.disabled) b.disabled = true;
      b.addEventListener("click", function () {
        if (page === current) return;
        renderPagination(nav, total, page);
        nav.dispatchEvent(new CustomEvent("m-pagination-change", { bubbles: true, detail: { page: page } }));
      });
      nav.appendChild(b);
      return b;
    }
    btn("‹", current - 1, { label: "Previous page", disabled: current === 1 });
    var prev = 0;
    pageWindow(total, current).forEach(function (p) {
      if (prev && p - prev > 1) {
        var s = document.createElement("span");
        s.className = "m-pagination__ellipsis";
        s.setAttribute("aria-hidden", "true");
        s.textContent = "…";
        nav.appendChild(s);
      }
      btn(String(p), p, { label: "Page " + p, current: p === current });
      prev = p;
    });
    btn("›", current + 1, { label: "Next page", disabled: current === total });
  }

  function init() {
    document.querySelectorAll("[data-toast]").forEach(function (el) {
      el.addEventListener("click", function () {
        toast(el.getAttribute("data-message") || el.textContent.trim(), el.getAttribute("data-type") || undefined);
      });
    });
    document.querySelectorAll("[data-progress-run]").forEach(function (el) {
      el.addEventListener("click", function () {
        var bar = document.getElementById(el.getAttribute("data-progress-run"));
        if (bar) animateProgress(bar, function () { toast("Done", "ok"); });
      });
    });
    document.querySelectorAll(".m-range").forEach(function (el) {
      syncRange(el);
      el.addEventListener("input", function () { syncRange(el); });
    });
    initTabs(document);
    document.querySelectorAll("[data-pagination]").forEach(function (nav) {
      renderPagination(nav, nav.getAttribute("data-pagination"), nav.getAttribute("data-current"));
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  window.MidnightUI = {
    toast: toast, animateProgress: animateProgress, syncRange: syncRange,
    initTabs: initTabs, renderPagination: renderPagination
  };
})();
