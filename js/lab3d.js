/* ==========================================================================
   Lab 3D carousel. The project cards stand on a ring; the section stays in
   place while the visitor scrolls, and each scroll step turns the ring to
   the next project. Buttons, arrow keys, swipes and clicks on a side card
   turn it too. Cards are built by main.js; this file only places them.
   On phones and tablets the cards are a plain sideways swipe instead: the
   browser moves them itself, so nothing shakes while scrolling.
   With reduced motion the cards stay a plain list.
   ========================================================================== */
(function () {
  "use strict";
  var wrap = document.querySelector(".lab3d");
  if (!wrap) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var stage = wrap.querySelector(".lab3d__stage");
  var scene = wrap.querySelector(".lab3d__scene");
  var ring = wrap.querySelector(".stack");
  var nav = wrap.querySelector(".lab3d__nav");
  var prev = wrap.querySelector(".lab3d__prev");
  var next = wrap.querySelector(".lab3d__next");
  var count = wrap.querySelector(".lab3d__count");

  if (window.matchMedia("(max-width: 899px), (pointer: coarse)").matches) { swipe(); return; }

  wrap.classList.add("lab3d--on");
  nav.hidden = false;

  var items = [];
  var N = 0, step = 72, radius = 400;
  var cur = 0, target = 0, raf = 0, front = -1;
  var STEP_VH = 70; // scroll distance per project

  var clamp = function (v, a, b) { return Math.min(Math.max(v, a), b); };
  var pad = function (n) { return (n < 10 ? "0" : "") + n; };

  function collect() {
    items = Array.prototype.slice.call(ring.children).filter(function (li) { return !li.hidden; });
    N = items.length;
    step = 360 / Math.max(N, 5);
    var w = ring.offsetWidth || 360;
    radius = (w / 2) / Math.tan((step / 2) * Math.PI / 180) + w * 0.04;
    ring.style.setProperty("--r", radius.toFixed(1) + "px");
    var tallest = 0;
    items.forEach(function (li, i) {
      li.style.setProperty("--a", (i * step).toFixed(2) + "deg");
      tallest = Math.max(tallest, li.firstChild ? li.firstChild.offsetHeight : 0);
    });
    scene.style.height = tallest + "px";
    wrap.style.height = N > 1 ? "calc(100svh + " + (N - 1) * STEP_VH + "vh)" : "";
    nav.hidden = N < 2;
    front = -1;
    read();
    cur = target;
    paint();
  }

  // Scroll position -> which project faces front (a float between 0 and N-1)
  function span() { return Math.max(1, wrap.offsetHeight - stage.offsetHeight); }
  function read() {
    if (N < 2) { target = 0; return; }
    var top = wrap.getBoundingClientRect().top;
    target = clamp(-top / span(), 0, 1) * (N - 1);
  }

  function paint() {
    ring.style.transform = "translateZ(" + (-radius).toFixed(1) + "px) rotateY(" + (-cur * step).toFixed(3) + "deg)";
    items.forEach(function (li, i) {
      var d = i - cur;
      var c = Math.cos(d * step * Math.PI / 180);
      li.style.opacity = (0.12 + 0.88 * Math.pow(Math.max(c, 0), 1.6)).toFixed(3);
      li.classList.toggle("is-front", Math.abs(d) < 0.5);
    });
    var f = Math.round(cur);
    if (f !== front && N) {
      front = f;
      count.innerHTML = "<b>" + pad(f + 1) + "</b> / " + pad(N);
      prev.disabled = f <= 0;
      next.disabled = f >= N - 1;
    }
  }

  function frame() {
    raf = 0;
    cur += (target - cur) * 0.11;
    if (Math.abs(target - cur) < 0.001) cur = target;
    paint();
    if (cur !== target) raf = requestAnimationFrame(frame);
  }
  function kick() { if (!raf) raf = requestAnimationFrame(frame); }

  function goTo(i) {
    i = clamp(i, 0, N - 1);
    var top = wrap.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + (N > 1 ? (i / (N - 1)) * span() : 0) + 1, behavior: "smooth" });
  }

  window.addEventListener("scroll", function () { read(); kick(); }, { passive: true });
  var rt = 0;
  window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(collect, 150); });

  prev.addEventListener("click", function () { goTo(Math.round(cur) - 1); });
  next.addEventListener("click", function () { goTo(Math.round(cur) + 1); });

  stage.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") { goTo(Math.round(cur) - 1); e.preventDefault(); }
    if (e.key === "ArrowRight") { goTo(Math.round(cur) + 1); e.preventDefault(); }
  });

  // A side card turns to the front first; only the front card opens its story
  var dragged = false;
  ring.addEventListener("click", function (e) {
    var li = e.target.closest("li");
    var i = items.indexOf(li);
    if (dragged || (i > -1 && i !== Math.round(cur))) {
      e.preventDefault();
      e.stopPropagation();
      if (!dragged) goTo(i);
    }
    dragged = false;
  }, true);

  // Keyboard focus on a card brings it to the front
  ring.addEventListener("focusin", function (e) {
    var i = items.indexOf(e.target.closest("li"));
    if (i > -1 && i !== Math.round(cur)) goTo(i);
  });

  // Swipe or drag sideways to turn
  var sx = 0, sy = 0, down = false;
  scene.addEventListener("pointerdown", function (e) { down = true; dragged = false; sx = e.clientX; sy = e.clientY; });
  window.addEventListener("pointerup", function (e) {
    if (!down) return;
    down = false;
    var dx = e.clientX - sx, dy = e.clientY - sy;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      dragged = true;
      goTo(Math.round(cur) + (dx < 0 ? 1 : -1));
    }
  });

  // Cards are rebuilt on filter and language changes
  var mt = 0;
  new MutationObserver(function () {
    cancelAnimationFrame(mt);
    mt = requestAnimationFrame(collect);
  }).observe(ring, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] });

  collect();
  window.addEventListener("load", collect);

  /* ---------- Phones and tablets: native sideways swipe ---------- */
  function swipe() {
    var cards = [], at = -1, tick = 0;
    wrap.classList.add("lab3d--swipe");

    function centre(li) { return li.offsetLeft - (ring.clientWidth - li.offsetWidth) / 2; }
    function show() {
      tick = 0;
      var best = 0, gap = Infinity;
      cards.forEach(function (li, i) {
        var g = Math.abs(centre(li) - ring.scrollLeft);
        if (g < gap) { gap = g; best = i; }
      });
      if (best === at) return;
      at = best;
      count.innerHTML = "<b>" + (at < 9 ? "0" : "") + (at + 1) + "</b> / " + (cards.length < 10 ? "0" : "") + cards.length;
      prev.disabled = at <= 0;
      next.disabled = at >= cards.length - 1;
    }
    function turn(by) {
      var li = cards[Math.min(Math.max(at + by, 0), cards.length - 1)];
      if (li) ring.scrollTo({ left: centre(li), behavior: "smooth" });
    }
    function fill() {
      cards = Array.prototype.slice.call(ring.children).filter(function (li) { return !li.hidden; });
      nav.hidden = cards.length < 2;
      ring.scrollLeft = 0;
      at = -1;
      show();
    }

    ring.addEventListener("scroll", function () { if (!tick) tick = requestAnimationFrame(show); }, { passive: true });
    prev.addEventListener("click", function () { turn(-1); });
    next.addEventListener("click", function () { turn(1); });
    var wait = 0;
    new MutationObserver(function () {
      cancelAnimationFrame(wait);
      wait = requestAnimationFrame(fill);
    }).observe(ring, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] });
    fill();
  }
})();
