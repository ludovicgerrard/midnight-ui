/* Midnight UI helpers — plain JS, no dependencies.
   Usage: MidnightUI.toast("Saved", "ok") and declarative hooks:
   - [data-toast]              click -> toast(data-message, data-type)
   - [data-progress-run="id"]  click -> animate <progress id="id"> 0..100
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
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  window.MidnightUI = { toast: toast, animateProgress: animateProgress };
})();
