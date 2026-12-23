/* ==========================================================================
   Changing backgrounds: each section has its own scene, fixed behind the page.
   Scrolling plays the scene forwards and backwards, and the next section's
   scene melts in as it arrives. Phones, data saver and reduced motion get one
   still per section. Without this file the page keeps its plain backgrounds.
   To add a scene: put its frames in assets/bg/scenes/<name>/ and add a line to
   SCENES, in page order, and make that section see-through in css/style.css.
   ========================================================================== */
(function () {
  "use strict";

  var FRAMES = 62;
  var BASE = "assets/bg/scenes/";
  // veil: how much of the page colour covers the scene; side: extra veil on the left; x: focus of the crop
  // dark: the section is a night chapter with its own dark veil and light text (css/style.css)
  var SCENES = [
    { id: "top", name: "sawah", veil: 0.1, side: 0.8, x: 0.7 },
    { id: "about", name: "belajar", veil: 0.52, side: 0.7, x: 0.7 },
    { id: "journey", name: "jalan", veil: 0.66, side: 0, x: 0.45 },
    { id: "projects", name: "meja", veil: 0, side: 0, x: 0.55, dark: true },
    { id: "playbooks", name: "rak", veil: 0.8, side: 0, x: 0.3 },
    { id: "skills", name: "gudang", veil: 0.82, side: 0, x: 0.5 },
    { id: "contact", name: "senja", veil: 0, side: 0, x: 0.6, dark: true }
  ];

  var root = document.documentElement;
  var small = window.matchMedia("(max-width: 800px)").matches;
  var saveData = !!(navigator.connection && navigator.connection.saveData);
  var still = small || saveData || window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var scenes = SCENES.map(function (s) {
    return { el: document.getElementById(s.id), name: s.name, veil: s.veil, side: s.side, x: s.x, dark: s.dark, imgs: [], blobs: [], busy: {}, started: false, live: false, pos: 0 };
  }).filter(function (s) { return s.el; });
  if (!scenes.length) return;

  var layer = document.createElement("div");
  layer.className = "scenes";
  layer.setAttribute("aria-hidden", "true");
  var canvas = document.createElement("canvas");
  var veil = document.createElement("div");
  veil.className = "scenes__veil";
  layer.appendChild(canvas);
  layer.appendChild(veil);
  var ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx || !window.createImageBitmap || !window.fetch) return;

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* ---------- Loading: a coarse pass first, then the frames in between ---------- */
  function load(s) {
    if (s.started) return;
    s.started = true;
    if (still) {
      fetchFrame(s, 0, small ? BASE + s.name + "-hp.webp" : BASE + s.name + "/36.webp", function () {});
      return;
    }
    var order = [], seen = {};
    [8, 4, 2, 1].forEach(function (step) {
      for (var i = 0; i < FRAMES; i += step) if (!seen[i]) { seen[i] = 1; order.push(i); }
    });
    var next = 0;
    function more() {
      if (next >= order.length) return;
      var i = order[next++];
      fetchFrame(s, i, BASE + s.name + "/" + (i < 9 ? "0" : "") + (i + 1) + ".webp", more);
    }
    for (var k = 0; k < 4; k++) more();
  }

  function fetchFrame(s, i, src, done, tries) {
    fetch(src).then(function (res) {
      if (!res.ok) throw new Error(res.status);
      return res.blob();
    }).then(function (blob) {
      s.blobs[i] = blob;
      if (s.live || !root.classList.contains("scenes-on")) windowOf(s);
      done();
    }).catch(function () {
      tries = tries || 0;
      if (tries >= 3) { done(); return; }
      setTimeout(function () { fetchFrame(s, i, src, done, tries + 1); }, 500 * (tries + 1));
    });
  }

  /* Frames are kept as small files and decoded off the main thread, only around
     the current position (plus every eighth frame, so a jump always has a picture). */
  var AHEAD = 7;
  function wanted(s, i) {
    return still || (s.live && (i % 8 === 0 || Math.abs(i - s.aim) <= AHEAD));
  }
  function decode(s, i) {
    if (!s.blobs[i] || s.imgs[i] || s.busy[i]) return;
    s.busy[i] = true;
    createImageBitmap(s.blobs[i]).then(function (bmp) {
      s.busy[i] = false;
      if (!wanted(s, i)) { bmp.close(); return; }
      s.imgs[i] = bmp;
      ready();
      request();
    }, function () { s.busy[i] = false; s.blobs[i] = null; });
  }
  function windowOf(s) {
    for (var i = 0; i < FRAMES; i++) {
      if (wanted(s, i)) decode(s, i);
      else if (s.imgs[i]) { s.imgs[i].close(); s.imgs[i] = null; }
    }
  }

  // The plain backgrounds stay until the first scene in view can be drawn
  function ready() {
    if (root.classList.contains("scenes-on")) return;
    root.classList.add("scenes-on");
    resize(); // the layer had no size while it was hidden
  }

  function nearest(s, i) {
    for (var d = 0; d < FRAMES; d++) {
      if (s.imgs[i - d]) return s.imgs[i - d];
      if (s.imgs[i + d]) return s.imgs[i + d];
    }
    return null;
  }

  /* ---------- Drawing ---------- */
  function paint(img, alpha, focus) {
    if (!img || alpha <= 0) return;
    var cw = canvas.width, ch = canvas.height;
    var k = Math.max(cw / img.width, ch / img.height);
    var w = img.width * k, h = img.height * k;
    ctx.globalAlpha = alpha;
    ctx.drawImage(img, (cw - w) * (small ? 0.5 : focus), (ch - h) * 0.5, w, h);
  }

  function drawScene(s, alpha) {
    if (still) { paint(s.imgs[0], alpha, s.x); return; }
    var i = Math.floor(s.pos), f = s.pos - i;
    var a = nearest(s, i);
    paint(a, alpha, s.x);
    // blend towards the next frame so slow scrolling does not step
    if (f > 0.02 && s.imgs[i] && s.imgs[i + 1]) paint(s.imgs[i + 1], alpha * f, s.x);
  }

  function resize() {
    // the frames are 1344 px wide: a larger canvas costs time and adds nothing
    var dpr = small ? Math.min(window.devicePixelRatio || 1, 2) : Math.min(window.devicePixelRatio || 1, 1440 / layer.clientWidth || 1);
    var w = Math.round(layer.clientWidth * dpr), h = Math.round(layer.clientHeight * dpr);
    if (w !== canvas.width || h !== canvas.height) { canvas.width = w; canvas.height = h; }
    request();
  }

  var raf = 0;
  function request() { if (!raf) raf = requestAnimationFrame(frame); }

  function frame() {
    raf = 0;
    var vh = window.innerHeight, moving = false;
    var rects = scenes.map(function (s) { return s.el.getBoundingClientRect(); });

    // How far each section has come in: 0 when its top is low on the screen, 1 when it is high
    var enter = rects.map(function (r, i) { 
      if (i === 0) return 1;
      return clamp((vh * 0.8 - r.top) / (vh * 0.55), 0, 1);
    });

    var v = scenes[0].veil, side = scenes[0].side;
    ctx.globalAlpha = 1;
    scenes.forEach(function (s, i) {
      var r = rects[i];
      if (r.top < vh * 2 && r.bottom > -vh) load(s);
      // Light sections keep their veil until their text has scrolled out from above a dark one
      // and spread it early when they follow one, so their dark text is never on a night picture
      var e = s.dark ? clamp((vh * 0.35 - r.top) / (vh * 0.35), 0, 1)
        : i && scenes[i - 1].dark ? clamp((vh - r.top) / (vh * 0.25), 0, 1) : enter[i];
      v += (s.veil - v) * e;
      side += (s.side - side) * e;

      var start = i === 0 ? 0 : vh * 0.8;
      var target = clamp((start - r.top) / (r.height + (i === 0 ? 0 : vh * 0.8)), 0, 1) * (FRAMES - 1);
      var gap = target - s.pos;
      var covered = i + 1 < scenes.length && enter[i + 1] >= 1;
      var visible = enter[i] > 0 && !covered && r.bottom > -vh;
      s.aim = Math.round(target);
      s.live = r.top < vh * 1.5 && r.bottom > -vh * 0.5;
      if (s.started && (s.aim !== s.lastAim || s.live !== s.lastLive)) { s.lastAim = s.aim; s.lastLive = s.live; windowOf(s); }
      if (visible && Math.abs(gap) > 0.03 && !still) { s.pos += gap * 0.16; moving = true; }
      else s.pos = target;
      if (visible && (r.bottom > 0 || i + 1 < scenes.length)) drawScene(s, enter[i]);
    });
    veil.style.setProperty("--veil", v.toFixed(3));
    veil.style.setProperty("--side", side.toFixed(3));
    if (moving) request();
  }

  function start() {
    document.body.insertBefore(layer, document.body.firstChild);
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", resize);
    request();
  }
  // after the page itself has loaded, so the frames never slow the first paint
  if (document.readyState === "complete") start();
  else window.addEventListener("load", start);
})();
