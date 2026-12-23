/* ==========================================================================
   Changing backgrounds: each section has its own looping video, fixed behind
   the page. The next section's video melts in as it arrives. Only videos on
   screen play. Data saver and reduced motion get a still picture instead.
   Without this file the page keeps its plain backgrounds.
   To add a scene: put <name>.mp4, <name>-hp.mp4 (phones) and a first-frame
   .webp of each in assets/bg/scenes/, add a line to SCENES in page order, and
   make that section see-through in css/style.css.
   ========================================================================== */
(function () {
  "use strict";

  var BASE = "assets/bg/scenes/";
  var VER = "?v=2"; // raise it after replacing a video or picture
  // veil: how much of the page colour covers the scene; side: extra veil on the left; x: focus of the crop
  // clear: the scene shows almost bare; the section's text brings its own backing (css/style.css)
  // dark: the section is a night chapter with its own dark veil and light text (css/style.css)
  var SCENES = [
    { id: "top", name: "pelabuhan", veil: 0.06, side: 0.12, x: 0.7 },
    { id: "about", name: "belajar", veil: 0.1, side: 0.12, x: 0.7, clear: true },
    { id: "journey", name: "jalan", veil: 0.14, side: 0, x: 0.45, clear: true },
    { id: "projects", name: "meja", veil: 0, side: 0, x: 0.55, dark: true },
    { id: "playbooks", name: "rak", veil: 0.12, side: 0, x: 0.3, clear: true },
    { id: "skills", name: "gudang", veil: 0.12, side: 0, x: 0.5, clear: true },
    { id: "contact", name: "senja", veil: 0, side: 0, x: 0.6, dark: true }
  ];

  var root = document.documentElement;
  var small = window.matchMedia("(max-width: 800px)").matches;
  var saveData = !!(navigator.connection && navigator.connection.saveData);
  var still = saveData || window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var scenes = SCENES.map(function (s) {
    return { el: document.getElementById(s.id), src: BASE + s.name + (small ? "-hp" : ""), veil: s.veil, side: s.side, x: s.x, dark: s.dark, clear: s.clear };
  }).filter(function (s) { return s.el; });
  if (!scenes.length) return;

  var layer = document.createElement("div");
  layer.className = "scenes";
  layer.setAttribute("aria-hidden", "true");
  scenes.forEach(function (s) {
    var v = s.video = document.createElement("video");
    v.muted = v.loop = v.playsInline = true;
    v.setAttribute("muted", "");
    v.setAttribute("playsinline", "");
    v.disablePictureInPicture = true;
    v.tabIndex = -1;
    v.style.objectPosition = (small ? 50 : s.x * 100) + "% 50%";
    v.style.visibility = "hidden";
    layer.appendChild(v);
  });
  var veil = document.createElement("div");
  veil.className = "scenes__veil";
  layer.appendChild(veil);

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* ---------- Loading: the first frame as a picture, then the video ---------- */
  function load(s) {
    if (s.started) return;
    s.started = true;
    var img = new Image();
    img.onload = function () {
      s.video.poster = img.src;
      // The plain backgrounds stay until the first scene can be shown
      root.classList.add("scenes-on");
      if (!still) fetchVideo(s, 0);
      request();
    };
    img.onerror = function () { if (!still) fetchVideo(s, 0); };
    img.src = s.src + ".webp" + VER;
  }

  // Fetched whole, so looping never depends on the server answering range requests
  function fetchVideo(s, tries) {
    fetch(s.src + ".mp4" + VER).then(function (res) {
      if (!res.ok) throw new Error(res.status);
      return res.blob();
    }).then(function (blob) {
      s.video.src = URL.createObjectURL(blob);
      s.ready = true;
      root.classList.add("scenes-on");
      request();
    }).catch(function () {
      if (tries < 3) setTimeout(function () { fetchVideo(s, tries + 1); }, 800 * (tries + 1));
    });
  }

  function play(s, on) {
    if (!s.ready) return;
    if (on && s.video.paused) {
      var p = s.video.play();
      if (p) p.catch(function () {}); // battery saver may refuse: the first frame stays
    } else if (!on && !s.video.paused) s.video.pause();
  }

  /* ---------- Which scene shows, and how far it has melted in ---------- */
  var raf = 0;
  function request() { if (!raf) raf = requestAnimationFrame(frame); }

  function frame() {
    raf = 0;
    var vh = window.innerHeight;
    var rects = scenes.map(function (s) { return s.el.getBoundingClientRect(); });

    // 0 when the section's top is low on the screen, 1 when it is high
    var enter = rects.map(function (r, i) {
      return i === 0 ? 1 : clamp((vh * 0.8 - r.top) / (vh * 0.55), 0, 1);
    });

    var v = scenes[0].veil, side = scenes[0].side;
    scenes.forEach(function (s, i) {
      var r = rects[i];
      if (r.top < vh * 2.5 && r.bottom > -vh) load(s);
      // Light sections keep their veil until their text has scrolled out from above a dark one
      // and spread it early when they follow one, so their dark text is never on a night picture
      // Clear sections thin the veil only once the text above them has mostly left
      var e = s.clear ? clamp((vh * 0.45 - r.top) / (vh * 0.35), 0, 1)
        : s.dark ? clamp((vh * 0.35 - r.top) / (vh * 0.35), 0, 1)
        : i && scenes[i - 1].dark ? clamp((vh - r.top) / (vh * 0.25), 0, 1) : enter[i];
      v += (s.veil - v) * e;
      side += (s.side - side) * e;

      var covered = i + 1 < scenes.length && enter[i + 1] >= 1;
      var visible = enter[i] > 0 && !covered;
      s.video.style.visibility = visible ? "visible" : "hidden";
      s.video.style.opacity = enter[i];
      play(s, visible);
    });
    veil.style.setProperty("--veil", v.toFixed(3));
    veil.style.setProperty("--side", side.toFixed(3));
  }

  function start() {
    document.body.insertBefore(layer, document.body.firstChild);
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    window.addEventListener("touchend", request, { passive: true });
    document.addEventListener("visibilitychange", request);
    request();
  }
  // after the page itself has loaded, so the videos never slow the first paint
  if (document.readyState === "complete") start();
  else window.addEventListener("load", start);
})();
