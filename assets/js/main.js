/**
 * VESPER — main.js
 * Mobile menu · nav scroll-state · lamp-glow tracking (signature) ·
 * scroll-reveal · count-up · work filter · single-open accordion.
 * Vanilla, progressive-enhancement, passive listeners, reduced-motion aware.
 */
(function () {
  "use strict";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Mobile menu ---------- */
  var menuBtn = document.getElementById("menu-toggle");
  var menu = document.getElementById("mobile-menu");
  if (menuBtn && menu) {
    var setMenu = function (open) {
      menu.classList.toggle("is-open", open);
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      document.body.style.overflow = open ? "hidden" : "";
    };
    menuBtn.addEventListener("click", function () {
      setMenu(!menu.classList.contains("is-open"));
    });
    menu.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () { setMenu(false); });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.classList.contains("is-open")) setMenu(false);
    });
  }

  /* ---------- Nav scroll-state ---------- */
  var nav = document.getElementById("site-nav");
  if (nav) {
    var onScroll = function () { nav.classList.toggle("is-scrolled", window.scrollY > 8); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Lamp-glow tracking (signature) ---------- */
  var glows = document.querySelectorAll(".lamp-glow");
  if (glows.length && !reduce) {
    var pending = false, lastX = 0, lastY = 0;
    var apply = function () {
      pending = false;
      glows.forEach(function (g) {
        var r = g.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight) return;
        var x = ((lastX - r.left) / r.width) * 100;
        var y = ((lastY - r.top) / r.height) * 100;
        g.style.setProperty("--mx", Math.max(-20, Math.min(120, x)).toFixed(1) + "%");
        g.style.setProperty("--my", Math.max(-20, Math.min(120, y)).toFixed(1) + "%");
      });
    };
    window.addEventListener("pointermove", function (e) {
      lastX = e.clientX; lastY = e.clientY;
      if (!pending) { pending = true; window.requestAnimationFrame(apply); }
    }, { passive: true });
  }

  /* ---------- Scroll-reveal ---------- */
  var reveals = document.querySelectorAll("[data-reveal]");
  if (reveals.length) {
    if (!("IntersectionObserver" in window) || reduce) {
      reveals.forEach(function (el) { el.classList.add("in-view"); });
    } else {
      var ro = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add("in-view"); ro.unobserve(en.target); }
        });
      }, { rootMargin: "0px 0px -10% 0px", threshold: 0.12 });
      reveals.forEach(function (el) { ro.observe(el); });
    }
  }

  /* ---------- Count-up ---------- */
  var counters = document.querySelectorAll("[data-count-to]");
  if (counters.length) {
    var run = function (el) {
      var target = parseInt(el.getAttribute("data-count-to"), 10) || 0;
      if (reduce) { el.textContent = String(target); return; }
      var start = null, dur = 1100;
      var step = function (t) {
        if (start === null) start = t;
        var p = Math.min(1, (t - start) / dur);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = String(Math.round(eased * target));
        if (p < 1) window.requestAnimationFrame(step);
        else el.textContent = String(target);
      };
      window.requestAnimationFrame(step);
    };
    if (!("IntersectionObserver" in window)) {
      counters.forEach(function (el) { el.textContent = el.getAttribute("data-count-to"); });
    } else {
      var co = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { run(en.target); co.unobserve(en.target); }
        });
      }, { threshold: 0.6 });
      counters.forEach(function (el) { co.observe(el); });
    }
  }

  /* ---------- Work filter ---------- */
  var tabs = document.querySelectorAll(".filter-tab");
  var cards = document.querySelectorAll(".project-card");
  if (tabs.length && cards.length) {
    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        var f = tab.getAttribute("data-filter");
        tabs.forEach(function (t) { t.setAttribute("aria-pressed", t === tab ? "true" : "false"); });
        cards.forEach(function (card) {
          var cats = (card.getAttribute("data-cat") || "").split(/\s+/);
          var show = f === "all" || cats.indexOf(f) !== -1;
          card.classList.toggle("is-hidden", !show);
        });
      });
    });
  }

  /* ---------- Accordion: keep one open ---------- */
  var items = document.querySelectorAll(".accordion-item");
  if (items.length) {
    items.forEach(function (item) {
      item.addEventListener("toggle", function () {
        if (item.open) {
          items.forEach(function (other) { if (other !== item) other.open = false; });
        }
      });
    });
  }
})();
