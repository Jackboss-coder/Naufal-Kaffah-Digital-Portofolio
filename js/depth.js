/* ==========================================================================
   Depth: 3D tilt on cards and the portrait, scroll depth on the journey.
   Small, calm angles. Nothing here runs when the visitor prefers less motion.
   ========================================================================== */
(function () {
  "use strict";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion) return;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- Lab cards tilt toward the cursor ---------- */
  var TILT = ".stack-card";
  var current = null;

  function reset(el) {
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
    el.classList.remove("is-tilting");
  }

  if (finePointer) {
    document.addEventListener("pointermove", function (e) {
      var el = e.target.closest ? e.target.closest(TILT) : null;
      if (current && current !== el) { reset(current); current = null; }
      if (!el) return;
      current = el;
      var r = el.getBoundingClientRect();
      var nx = (e.clientX - r.left) / r.width - 0.5;
      var ny = (e.clientY - r.top) / r.height - 0.5;
      // big cards tilt less
      var max = r.width > 700 ? 2.5 : 7;
      el.style.setProperty("--rx", (-ny * max).toFixed(2) + "deg");
      el.style.setProperty("--ry", (nx * max).toFixed(2) + "deg");
      el.style.setProperty("--gx", ((nx + 0.5) * 100).toFixed(1) + "%");
      el.style.setProperty("--gy", ((ny + 0.5) * 100).toFixed(1) + "%");
      el.classList.add("is-tilting");
    }, { passive: true });
    document.addEventListener("pointerleave", function () { if (current) { reset(current); current = null; } });
  }

  /* ---------- Portrait turns slightly toward the cursor ---------- */
  var hero = document.querySelector(".hero");
  var portrait = document.querySelector(".portrait");
  if (finePointer && hero && portrait) {
    hero.addEventListener("pointermove", function (e) {
      var nx = e.clientX / window.innerWidth - 0.5;
      var ny = e.clientY / window.innerHeight - 0.5;
      portrait.style.setProperty("--pry", (nx * 8).toFixed(2) + "deg");
      portrait.style.setProperty("--prx", (-ny * 6).toFixed(2) + "deg");
    }, { passive: true });
    hero.addEventListener("pointerleave", function () {
      portrait.style.setProperty("--pry", "0deg");
      portrait.style.setProperty("--prx", "0deg");
    });
  }

  /* ---------- Journey: cards roll through space while scrolling ---------- */
  var cards = Array.prototype.slice.call(document.querySelectorAll(".stop__card"));
  var shelf = document.querySelector(".shelf");
  var ticking = false;
  function roll() {
    ticking = false;
    var vh = window.innerHeight;
    cards.forEach(function (c) {
      var r = c.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      // -1 at the bottom of the screen, 0 in the middle, 1 at the top
      var p = Math.max(-1, Math.min(1, (vh / 2 - (r.top + r.height / 2)) / (vh / 2)));
      c.style.setProperty("--sx", (-p * 9).toFixed(2) + "deg");
      c.style.setProperty("--sz", (-Math.abs(p) * 40).toFixed(1) + "px");
    });
    // Shelf: books turn a little as the shelf passes, like walking past it
    if (shelf) {
      var s = shelf.getBoundingClientRect();
      if (s.bottom > 0 && s.top < vh) {
        var q = Math.max(-1, Math.min(1, (vh / 2 - (s.top + s.height / 2)) / (vh / 2)));
        shelf.style.setProperty("--sway", (q * 14).toFixed(2) + "deg");
      }
    }
  }
  function onScroll() {
    if (!ticking) { ticking = true; requestAnimationFrame(roll); }
  }
  if (cards.length || shelf) {
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    roll();
  }
})();
