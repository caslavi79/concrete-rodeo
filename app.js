/* =========================================================================
   Concrete Rodeo — shared front-end behavior. Vanilla JS, no dependencies.
   Nav, FAQ accordion, event filtering, scroll reveal, Events/Guides/FAQ sub-tabs.
   ========================================================================= */
(function () {
  "use strict";

  /* Mobile nav toggle — hamburger opens the slide-down menu; any link closes it. */
  function initNav() {
    var burger = document.getElementById("navBurger");
    var menu = document.getElementById("mobileMenu");
    if (!burger || !menu) return;
    burger.setAttribute("aria-controls", menu.id);
    burger.addEventListener("click", function () {
      var open = menu.classList.toggle("open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
    menu.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        menu.classList.remove("open");
        burger.setAttribute("aria-expanded", "false");
      });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape" || !menu.classList.contains("open")) return;
      menu.classList.remove("open");
      burger.setAttribute("aria-expanded", "false");
      burger.focus();
    });
    document.documentElement.classList.add("nav-ready");
  }

  /* Events filtering — category chips toggle visibility of [data-cat] cards.
     "all" shows everything. Active chip gets .active. */
  function initEventsFilter() {
    var chips = document.querySelectorAll("[data-filter]");
    if (!chips.length) return;
    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        var f = chip.getAttribute("data-filter");
        chips.forEach(function (c) {
          var on = c === chip;
          c.classList.toggle("active", on);
          c.setAttribute("aria-pressed", on ? "true" : "false");
        });
        document.querySelectorAll("[data-cat]").forEach(function (card) {
          var show = f === "all" || card.getAttribute("data-cat") === f;
          card.style.display = show ? "" : "none";
        });
      });
    });
    document.documentElement.classList.add("filters-ready");
  }

  /* Reveal on scroll — fade/slide in. Honors prefers-reduced-motion via CSS. */
  function initReveal() {
    var els = document.querySelectorAll(".reveal");
    if (!els.length) return;
    if (!("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.02, rootMargin: "0px 0px 120px 0px" });
    els.forEach(function (el) { io.observe(el); });
    document.documentElement.classList.add("reveal-ready");
  }

  /* Events / FAQ sticky sub-tabs — scroll-spy + smooth jump. Only runs when
     both sections are present (the Events & FAQ page). */
  function initSubtabs() {
    var tabs = document.querySelectorAll(".subtab");
    var events = document.getElementById("events");
    var faq = document.getElementById("faq");
    var guides = document.getElementById("guides");
    if (!tabs.length || !events || !faq) return;
    function setActive(id) {
      tabs.forEach(function (t) {
        var active = t.getAttribute("data-sub") === id;
        t.classList.toggle("active", active);
        if (active) t.setAttribute("aria-current", "location");
        else t.removeAttribute("aria-current");
      });
    }
    var current;
    function update() {
      var bar = tabs[0].parentElement.getBoundingClientRect();
      var line = Math.max(window.innerHeight * 0.35, bar.height + 100);
      var id = faq.getBoundingClientRect().top <= line ? "faq" :
        guides && guides.getBoundingClientRect().top <= line ? "guides" : "events";
      if (id !== current) {
        current = id;
        setActive(id);
      }
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    window.addEventListener("pageshow", update);
  }

  document.addEventListener("DOMContentLoaded", function () {
    initNav();
    initEventsFilter();
    initReveal();
    initSubtabs();
  });
})();
