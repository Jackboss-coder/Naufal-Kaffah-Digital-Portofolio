/* Playbook shelf: the highlighted book comes off the shelf and its details
   show in the panel below. Links open the playbook as usual. */
(function () {
  "use strict";
  var shelf = document.querySelector(".shelf");
  if (!shelf) return;
  var detail = shelf.querySelector(".shelf__detail");
  var books = Array.prototype.slice.call(shelf.querySelectorAll(".book"));
  var active = null;

  function show(book) {
    if (book === active) return;
    if (active) active.classList.remove("is-active");
    active = book;
    if (!book) return;
    book.classList.add("is-active");
    if (!detail) return;
    var info = book.querySelector(".book__info");
    detail.innerHTML = info.innerHTML;
    detail.classList.remove("is-filled");
    void detail.offsetWidth; // restart the small entrance
    detail.classList.add("is-filled");
  }

  books.forEach(function (book) {
    var link = book.querySelector(".book__link");
    book.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") show(book); });
    link.addEventListener("focus", function () { show(book); });
  });
  shelf.querySelector(".shelf__books").addEventListener("pointerleave", function () { show(null); });

  // Keep the panel in the current language after a switch
  var langBtn = document.querySelector(".lang-toggle");
  if (langBtn) langBtn.addEventListener("click", function () {
    setTimeout(function () {
      if (active && detail) detail.innerHTML = active.querySelector(".book__info").innerHTML;
    }, 0);
  });
})();
