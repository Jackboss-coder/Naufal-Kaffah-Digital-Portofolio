/* Rak Playbook: theme, language, mobile menu and topic search.
   The shelf itself is static HTML (written by sinkron.py), so it works without this file. */
(function () {
  "use strict";
  var root = document.documentElement;

  function save(key, value) {
    try { localStorage.setItem(key, value); } catch (e) { /* storage unavailable */ }
  }

  var LABEL = {
    en: { theme: ["Switch to dark mode", "Switch to light mode"], lang: "Switch language to Bahasa Indonesia",
          menu: ["Open menu", "Close menu"], found: function (n, c) { return n + (n === 1 ? " topic" : " topics") + " · " + c + " playbook" + (c === 1 ? "" : "s"); } },
    id: { theme: ["Beralih ke mode gelap", "Beralih ke mode terang"], lang: "Ganti bahasa ke English",
          menu: ["Buka menu", "Tutup menu"], found: function (n, c) { return n + " materi · " + c + " playbook"; } }
  };
  function lang() { return root.getAttribute("lang") === "id" ? "id" : "en"; }

  /* ---------- Theme ---------- */
  var themeBtn = document.querySelector(".theme-toggle");
  function labelTheme() {
    if (themeBtn) themeBtn.setAttribute("aria-label", LABEL[lang()].theme[root.getAttribute("data-theme") === "dark" ? 1 : 0]);
  }
  if (themeBtn) themeBtn.addEventListener("click", function () {
    var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    save("theme", next);
    labelTheme();
  });

  /* ---------- Mobile menu ---------- */
  var navToggle = document.querySelector(".nav__toggle");
  var navMenu = document.getElementById("nav-menu");
  function setMenu(open) {
    if (!navToggle || !navMenu) return;
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", LABEL[lang()].menu[open ? 1 : 0]);
    navMenu.classList.toggle("is-open", open);
  }
  if (navToggle && navMenu) {
    navToggle.addEventListener("click", function () { setMenu(navToggle.getAttribute("aria-expanded") !== "true"); });
    navMenu.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && navToggle.getAttribute("aria-expanded") === "true") { setMenu(false); navToggle.focus(); }
    });
    window.matchMedia("(min-width: 900px)").addEventListener("change", function (e) { if (e.matches) setMenu(false); });
  }

  /* ---------- Language ---------- */
  var langBtn = document.querySelector(".lang-toggle");
  var input = document.getElementById("cari");
  function applyLang() {
    var l = lang();
    if (langBtn) langBtn.setAttribute("aria-label", LABEL[l].lang);
    if (input) input.placeholder = input.getAttribute("data-ph-" + l) || input.placeholder;
    document.title = l === "id" ? "Playbook — Naufal Kaffah" : "Playbooks — Naufal Kaffah";
    labelTheme();
    setMenu(navToggle && navToggle.getAttribute("aria-expanded") === "true");
    search();
  }
  if (langBtn) langBtn.addEventListener("click", function () {
    var next = lang() === "en" ? "id" : "en";
    root.setAttribute("lang", next);
    save("lang", next);
    applyLang();
  });

  /* ---------- Search across every topic ---------- */
  var cards = Array.prototype.slice.call(document.querySelectorAll(".pb"));
  var found = document.querySelector(".rak__found");
  var empty = document.querySelector(".rak__empty");
  var opened = []; // details opened by a search, closed again when it is cleared

  function norm(s) {
    return String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  }
  cards.forEach(function (card) {
    card._cari = norm(card.getAttribute("data-cari") || "");
    card._items = Array.prototype.slice.call(card.querySelectorAll(".pb__list li")).map(function (li) {
      var t = li.querySelector(".pb__t");
      return { li: li, t: t, raw: t.textContent, key: norm(t.textContent) };
    });
  });

  function mark(item, q) {
    if (!q) { item.t.textContent = item.raw; return; }
    var i = item.key.indexOf(q);
    if (i < 0) { item.t.textContent = item.raw; return; }
    item.t.textContent = "";
    item.t.appendChild(document.createTextNode(item.raw.slice(0, i)));
    var m = document.createElement("mark");
    m.textContent = item.raw.slice(i, i + q.length);
    item.t.appendChild(m);
    item.t.appendChild(document.createTextNode(item.raw.slice(i + q.length)));
  }

  function search() {
    if (!input) return;
    var q = norm(input.value.trim());
    opened.forEach(function (d) { d.open = false; });
    opened = [];
    var total = 0, shown = 0;
    cards.forEach(function (card) {
      var cardHit = !!q && card._cari.indexOf(q) >= 0;
      var hits = 0;
      card._items.forEach(function (it) { it.hit = !!q && it.key.indexOf(q) >= 0; if (it.hit) hits++; });
      // Topic matches narrow the list; a card matched only by its title or description shows every topic.
      card._items.forEach(function (it) {
        it.li.hidden = hits > 0 && !it.hit;
        mark(it, it.hit ? q : "");
      });
      card.querySelectorAll(".pb__group").forEach(function (g) {
        g.hidden = !g.querySelector("li:not([hidden])");
      });
      var visible = !q || cardHit || hits > 0;
      card.hidden = !visible;
      if (visible) shown++;
      total += hits;
      var toc = card.querySelector(".pb__toc");
      if (hits > 0 && toc && !toc.open) { toc.open = true; opened.push(toc); }
    });
    if (found) found.textContent = q ? LABEL[lang()].found(total, shown) : "";
    if (empty) empty.hidden = !q || shown > 0;
  }
  if (input) input.addEventListener("input", search);

  var year = document.querySelector("[data-year]");
  if (year) year.textContent = String(Math.max(2027, new Date().getFullYear()));

  applyLang();
})();
