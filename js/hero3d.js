/* ==========================================================================
   Hero 3D: a network of AI-agent nodes with twelve floating playbook books.
   Everything sits behind the hero content (canvas.hero__3d) and is placed
   around the portrait, so the books read as floating behind the photo.
   Loaded as a module after the page has loaded; without WebGL nothing shows.
   ========================================================================== */
import * as THREE from "../assets/vendor/three/three.module.min.js";

const hero = document.querySelector(".hero");
const portrait = document.querySelector(".portrait");
const root = document.documentElement;

if (hero && portrait) start();

function start() {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const small = window.innerWidth < 760;

  const canvas = document.createElement("canvas");
  canvas.className = "hero__3d";
  canvas.setAttribute("aria-hidden", "true");

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
  } catch (e) {
    return; // no WebGL: the page works as before
  }
  hero.prepend(canvas);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const CAM_Z = 14;
  const FOV = 35;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 60);
  camera.position.set(0, 0, CAM_Z);

  const world = new THREE.Group(); // rotates with pointer and scroll
  scene.add(world);

  /* ---------- Lights ---------- */
  const ambient = new THREE.AmbientLight(0xffffff, 1.6);
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(-4, 6, 8);
  const rim = new THREE.PointLight(0xe6dcc0, 18, 30, 1.6);
  rim.position.set(3, -2, 4);
  scene.add(ambient, key, rim);

  /* ---------- Helpers ---------- */
  let W = 1, H = 1;
  // World units per CSS pixel at depth z (camera looks down -z from CAM_Z)
  const unitsPerPx = (z) => (2 * (CAM_Z - z) * Math.tan((FOV * Math.PI) / 360)) / H;
  const toWorld = (px, py, z) => {
    const k = unitsPerPx(z);
    return new THREE.Vector3((px - W / 2) * k, -(py - H / 2) * k, z);
  };
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const gauss = () => {
    let u = 0, v = 0;
    while (!u) u = rand();
    while (!v) v = rand();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  };

  function glowTexture() {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const g = c.getContext("2d");
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.25, "rgba(255,255,255,0.9)");
    grad.addColorStop(0.55, "rgba(255,255,255,0.25)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }
  const glow = glowTexture();

  /* ---------- Books (the twelve playbooks) ---------- */
  const TITLES = [
    "Marketing & Sales", "Digital Marketing", "Psikologi Digital", "Strategi Bisnis",
    "Berpikir Kritis", "Leader & Speaker", "Finance", "Akuntansi & Pajak",
    "Administrasi Bisnis", "Manajemen SDM", "Manajemen Operasi", "Matematika Kerja"
  ];
  // Four finishes, like the Nataraga plates: charcoal, slate, champagne, ivory
  const COVERS = [
    { bg: ["#3A3D45", "#22242A"], ink: "#EFEDE6", sub: "rgba(201,194,174,0.95)", rule: "#C9C2AE", edge: "#1C1E23" },
    { bg: ["#7C8085", "#5C6065"], ink: "#F4F2EC", sub: "rgba(239,237,230,0.85)", rule: "#E1DBCA", edge: "#4A4D52" },
    { bg: ["#D6CFBC", "#B8B09A"], ink: "#2B2E36", sub: "rgba(43,46,54,0.7)", rule: "#2B2E36", edge: "#9E967F" },
    { bg: ["#F7F5EF", "#E0DDD3"], ink: "#2B2E36", sub: "rgba(43,46,54,0.6)", rule: "#A0946F", edge: "#C9C5B8" }
  ];
  // Where each book floats, in portrait units: u across the panel width, v down its height, z depth (behind = negative)
  const SPOTS = [
    [-1.22, -0.62, -1.2], [-0.42, -1.02, -2.6], [0.62, -0.98, -1.4], [1.5, -0.68, -2.2],
    [1.9, -0.1, -0.9], [1.45, 0.38, -2.8], [1.8, 0.86, -1.1], [0.85, 1.08, -2.4],
    [-0.62, 1.02, -1.7], [-1.32, 0.52, -3.0], [-1.42, -0.06, -1.5], [0.18, -1.24, -3.4]
  ];

  function wrap(g, text, maxW) {
    const words = text.split(" ");
    const lines = [];
    let line = "";
    words.forEach((w) => {
      const test = line ? line + " " + w : w;
      if (g.measureText(test).width > maxW && line) { lines.push(line); line = w; }
      else line = test;
    });
    if (line) lines.push(line);
    return lines;
  }

  function coverTexture(i) {
    const c = document.createElement("canvas");
    c.width = 360;
    c.height = 500;
    const g = c.getContext("2d");
    const cv = COVERS[i % COVERS.length];
    const [a, b] = cv.bg;
    const grad = g.createLinearGradient(0, 0, 360, 500);
    grad.addColorStop(0, a);
    grad.addColorStop(1, b);
    g.fillStyle = grad;
    g.fillRect(0, 0, 360, 500);
    // soft light in the corner, like the portrait panel
    const shine = g.createRadialGradient(300, 40, 0, 300, 40, 260);
    shine.addColorStop(0, "rgba(255,255,255,0.22)");
    shine.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = shine;
    g.fillRect(0, 0, 360, 500);
    // spine shadow
    g.fillStyle = "rgba(0,0,0,0.18)";
    g.fillRect(0, 0, 16, 500);

    g.fillStyle = cv.sub;
    g.font = "700 24px Barlow, system-ui, sans-serif";
    g.fillText("PLAYBOOK", 40, 64);
    g.font = "600 22px ui-monospace, Consolas, monospace";
    g.fillText(String(i + 1).padStart(2, "0"), 280, 64);

    g.fillStyle = cv.ink;
    g.font = "800 52px Barlow, system-ui, sans-serif";
    const lines = wrap(g, TITLES[i], 290);
    lines.forEach((l, n) => g.fillText(l, 40, 300 - (lines.length - 1) * 54 + n * 54));

    g.fillStyle = cv.rule;
    g.fillRect(40, 370, 64, 6);
    g.fillStyle = cv.sub;
    g.font = "600 24px Barlow, system-ui, sans-serif";
    g.fillText("Naufal Kaffah", 40, 440);

    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }

  function pagesTexture() {
    const c = document.createElement("canvas");
    c.width = 64;
    c.height = 64;
    const g = c.getContext("2d");
    g.fillStyle = "#F4F1EA";
    g.fillRect(0, 0, 64, 64);
    g.fillStyle = "rgba(43,46,54,0.12)";
    for (let y = 2; y < 64; y += 4) g.fillRect(0, y, 64, 1);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  const books = [];
  const bookGroup = new THREE.Group();
  world.add(bookGroup);
  const pages = pagesTexture();

  function buildBooks() {
    TITLES.forEach((title, i) => {
      const cv = COVERS[i % COVERS.length];
      const a = cv.bg[0];
      const side = new THREE.MeshStandardMaterial({ map: pages, roughness: 0.9 });
      const spine = new THREE.MeshStandardMaterial({ color: new THREE.Color(cv.edge), roughness: 0.55 });
      const front = new THREE.MeshStandardMaterial({ map: coverTexture(i), roughness: 0.45, metalness: 0.05 });
      const back = new THREE.MeshStandardMaterial({ color: new THREE.Color(a), roughness: 0.6 });
      // BoxGeometry faces: +x, -x, +y, -y, +z (cover), -z (back)
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.72, 1, 0.14), [side, spine, side, side, front, back]);
      const holder = new THREE.Group();
      holder.add(mesh);
      bookGroup.add(holder);
      books.push({
        holder, mesh, base: new THREE.Vector3(), spot: SPOTS[i],
        phase: rand() * Math.PI * 2, speed: 0.55 + rand() * 0.4,
        delay: 0.25 + i * 0.09
      });
    });
  }

  /* ---------- Agent network ---------- */
  const COUNT = small ? 46 : 92;
  const nodes = []; // { base: Vector3, phase, amp, book? }
  let edges = []; // [a, b]
  const net = new THREE.Group();
  world.add(net);

  const nodeGeo = new THREE.BufferGeometry();
  const nodeMat = new THREE.PointsMaterial({ size: 0.22, map: glow, transparent: true, depthWrite: false, sizeAttenuation: true });
  const nodePoints = new THREE.Points(nodeGeo, nodeMat);
  const hubGeo = new THREE.BufferGeometry();
  const hubMat = new THREE.PointsMaterial({ size: 0.42, map: glow, transparent: true, depthWrite: false, sizeAttenuation: true });
  const hubPoints = new THREE.Points(hubGeo, hubMat);
  const lineGeo = new THREE.BufferGeometry();
  const lineMat = new THREE.LineBasicMaterial({ transparent: true, depthWrite: false });
  const lines = new THREE.LineSegments(lineGeo, lineMat);
  const pulseGeo = new THREE.BufferGeometry();
  const pulseMat = new THREE.PointsMaterial({ size: 0.3, map: glow, transparent: true, depthWrite: false, sizeAttenuation: true });
  const pulsePoints = new THREE.Points(pulseGeo, pulseMat);
  net.add(lines, nodePoints, hubPoints, pulsePoints);

  const pulses = [];
  let neighbours = [];

  function layout() {
    W = hero.clientWidth;
    H = hero.clientHeight;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();

    const hr = hero.getBoundingClientRect();
    const pr = portrait.getBoundingClientRect();
    const cx = pr.left - hr.left + pr.width / 2;
    const cy = pr.top - hr.top + pr.height * 0.52;
    const halfW = pr.width / 2;
    const halfH = pr.height / 2;
    const bookPx = pr.height * (small ? 0.15 : 0.15);

    // Books: place in screen space around the portrait, then push back to their depth
    books.forEach((b) => {
      const [u, v, z] = b.spot;
      const m = bookPx * 0.6;
      const px = Math.min(Math.max(cx + u * halfW, m), W - m);
      const py = Math.min(Math.max(cy + v * halfH, m), H - m);
      b.base.copy(toWorld(px, py, z));
      const s = bookPx * unitsPerPx(0);
      b.mesh.scale.setScalar(s);
      // turn the cover a little toward the portrait
      b.yaw = (px < cx ? 0.42 : -0.42) + (rand() - 0.5) * 0.3;
      b.pitch = (py < cy ? 0.12 : -0.12);
    });

    // Network nodes: mostly around the portrait, a few across the whole hero
    seed = 11;
    nodes.length = 0;
    for (let i = 0; i < COUNT; i++) {
      let px, py;
      if (rand() < 0.72) {
        px = cx + gauss() * Math.max(halfW * 1.25, W * 0.16);
        py = cy + gauss() * halfH * 0.75;
      } else {
        px = rand() * W;
        py = rand() * H;
      }
      px = Math.min(Math.max(px, 8), W - 8);
      py = Math.min(Math.max(py, 8), H - 8);
      const z = -6 + rand() * 6.4;
      nodes.push({ base: toWorld(px, py, z), phase: rand() * 6.28, amp: 0.05 + rand() * 0.1, hub: rand() < 0.12 });
    }
    // books are nodes too, so the agents connect to the playbooks
    books.forEach((b, i) => nodes.push({ base: b.base, phase: 0, amp: 0, book: i }));

    // Edges: each node to its nearest neighbours
    const set = new Set();
    edges = [];
    neighbours = nodes.map(() => []);
    nodes.forEach((n, i) => {
      const near = nodes
        .map((m, j) => ({ j, d: i === j ? Infinity : n.base.distanceTo(m.base) }))
        .sort((p, q) => p.d - q.d)
        .slice(0, n.book != null ? 3 : 2 + (i % 2));
      near.forEach(({ j, d }) => {
        if (d > 4.2) return;
        const k = i < j ? i + "-" + j : j + "-" + i;
        if (set.has(k)) return;
        set.add(k);
        edges.push([i, j]);
        neighbours[i].push(j);
        neighbours[j].push(i);
      });
    });

    nodeGeo.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(nodes.filter((n) => !n.hub && n.book == null).length * 3), 3));
    hubGeo.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(nodes.filter((n) => n.hub).length * 3), 3));
    lineGeo.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(edges.length * 6), 3));

    pulses.length = 0;
    const P = small ? 8 : 16;
    for (let i = 0; i < P && edges.length; i++) {
      const e = edges[Math.floor(rand() * edges.length)];
      pulses.push({ from: e[0], to: e[1], t: rand(), speed: 0.25 + rand() * 0.35 });
    }
    pulseGeo.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(pulses.length * 3), 3));
  }

  /* ---------- Theme ---------- */
  function applyTheme() {
    const dark = root.getAttribute("data-theme") === "dark";
    nodeMat.color.set(dark ? 0xc9c2ae : 0x8a7b55);
    hubMat.color.set(dark ? 0xefede6 : 0x2b2e36);
    pulseMat.color.set(dark ? 0xe1dbca : 0xa0946f);
    lineMat.color.set(dark ? 0xc9c2ae : 0x2b2e36);
    lineMat.opacity = dark ? 0.22 : 0.13;
    nodeMat.opacity = dark ? 0.9 : 0.75;
    hubMat.opacity = dark ? 0.95 : 0.8;
    pulseMat.opacity = 1;
    ambient.intensity = dark ? 1.1 : 1.6;
    rim.intensity = dark ? 26 : 18;
    requestFrame();
  }

  /* ---------- Motion state ---------- */
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  let scrollP = 0;
  let visible = true;
  let started = performance.now();
  let raf = 0;
  const tmp = new THREE.Vector3();

  function nodePos(n, t, out) {
    if (n.book != null) return out.copy(books[n.book].holder.position);
    return out.set(
      n.base.x + Math.sin(t * 0.5 + n.phase) * n.amp,
      n.base.y + Math.cos(t * 0.42 + n.phase) * n.amp,
      n.base.z
    );
  }

  const easeOut = (x) => 1 - Math.pow(1 - Math.min(Math.max(x, 0), 1), 3);

  function frame(now) {
    raf = 0;
    const t = reduceMotion ? 0 : (now - started) / 1000;
    const intro = reduceMotion ? 1 : easeOut(t / 1.8);

    pointer.x += (pointer.tx - pointer.x) * 0.05;
    pointer.y += (pointer.ty - pointer.y) * 0.05;

    world.rotation.y = pointer.x * 0.14 + scrollP * 0.35;
    world.rotation.x = pointer.y * 0.08 - scrollP * 0.12;
    camera.position.x = pointer.x * 0.35;
    camera.position.y = -pointer.y * 0.25;
    camera.lookAt(0, 0, 0);

    // Books: fly in from the back, then float
    books.forEach((b, i) => {
      const k = reduceMotion ? 1 : easeOut((t - b.delay) / 1.4);
      const bob = reduceMotion ? 0 : Math.sin(t * b.speed + b.phase) * 0.08;
      const rise = scrollP * (1.4 + (-b.spot[2]) * 0.5);
      b.holder.position.set(b.base.x, b.base.y + bob + rise, b.base.z - (1 - k) * 6);
      b.holder.scale.setScalar(0.001 + k * 0.999);
      b.holder.rotation.set(
        b.pitch + (reduceMotion ? 0 : Math.sin(t * 0.3 + b.phase) * 0.12),
        b.yaw + (reduceMotion ? 0 : Math.sin(t * 0.22 + b.phase) * 0.35) + (1 - k) * 1.6,
        reduceMotion ? 0 : Math.sin(t * 0.27 + b.phase * 2) * 0.06
      );
    });

    // Network
    const np = nodeGeo.attributes.position.array;
    const hp = hubGeo.attributes.position.array;
    let a = 0, h = 0;
    nodes.forEach((n) => {
      if (n.book != null) return;
      nodePos(n, t, tmp);
      const arr = n.hub ? hp : np;
      const o = n.hub ? h++ * 3 : a++ * 3;
      arr[o] = tmp.x; arr[o + 1] = tmp.y; arr[o + 2] = tmp.z;
    });
    nodeGeo.attributes.position.needsUpdate = true;
    hubGeo.attributes.position.needsUpdate = true;

    const lp = lineGeo.attributes.position.array;
    edges.forEach(([i, j], e) => {
      nodePos(nodes[i], t, tmp);
      lp[e * 6] = tmp.x; lp[e * 6 + 1] = tmp.y; lp[e * 6 + 2] = tmp.z;
      nodePos(nodes[j], t, tmp);
      lp[e * 6 + 3] = tmp.x; lp[e * 6 + 4] = tmp.y; lp[e * 6 + 5] = tmp.z;
    });
    lineGeo.attributes.position.needsUpdate = true;

    // Pulses: tasks travelling between agents
    const pp = pulseGeo.attributes.position.array;
    const dt = reduceMotion ? 0 : 1 / 60;
    pulses.forEach((p, i) => {
      p.t += dt * p.speed;
      if (p.t >= 1) {
        const opts = neighbours[p.to].filter((j) => j !== p.from);
        p.from = p.to;
        p.to = opts.length ? opts[Math.floor(Math.random() * opts.length)] : neighbours[p.to][0];
        p.t = 0;
      }
      const A = nodePos(nodes[p.from], t, new THREE.Vector3());
      const B = nodePos(nodes[p.to], t, tmp);
      A.lerp(B, p.t);
      pp[i * 3] = A.x; pp[i * 3 + 1] = A.y; pp[i * 3 + 2] = A.z;
    });
    pulseGeo.attributes.position.needsUpdate = true;

    const fade = intro * (1 - Math.min(scrollP * 1.15, 1));
    canvas.style.opacity = fade.toFixed(3);
    lineMat.opacity = (root.getAttribute("data-theme") === "dark" ? 0.22 : 0.13);

    renderer.render(scene, camera);
    if (!reduceMotion && visible && !document.hidden) raf = requestAnimationFrame(frame);
  }

  function requestFrame() {
    if (!raf) raf = requestAnimationFrame(frame);
  }

  /* ---------- Events ---------- */
  if (finePointer && !reduceMotion) {
    window.addEventListener("pointermove", (e) => {
      pointer.tx = e.clientX / window.innerWidth - 0.5;
      pointer.ty = e.clientY / window.innerHeight - 0.5;
    }, { passive: true });
  }

  window.addEventListener("scroll", () => {
    scrollP = Math.min(Math.max(window.scrollY / (hero.offsetHeight || 1), 0), 1);
    if (reduceMotion) requestFrame();
  }, { passive: true });

  let resizeTimer = 0;
  let lastW = window.innerWidth;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      // Mobile browsers fire resize when the address bar hides; only rebuild on width change
      if (window.innerWidth === lastW && Math.abs(hero.clientHeight - H) < 2) return;
      lastW = window.innerWidth;
      layout();
      requestFrame();
    }, 150);
  });

  new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    if (visible) requestFrame();
  }).observe(hero);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) requestFrame(); });
  new MutationObserver(applyTheme).observe(root, { attributes: true, attributeFilter: ["data-theme"] });

  /* ---------- Go ---------- */
  const fontsReady = document.fonts && document.fonts.load
    ? Promise.all([document.fonts.load("800 52px Barlow"), document.fonts.load("700 24px Barlow"), document.fonts.load("600 24px Barlow")]).catch(() => {})
    : Promise.resolve();
  fontsReady.then(() => {
    buildBooks();
    layout();
    applyTheme();
    scrollP = Math.min(Math.max(window.scrollY / (hero.offsetHeight || 1), 0), 1);
    started = performance.now();
    canvas.classList.add("is-ready");
    requestFrame();
  });
}
