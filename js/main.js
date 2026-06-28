/* ============================================================
   MIZBAN APPLY — App logic
   i18n · nav · tabs · forms · reveals
   ============================================================ */
(function () {
  "use strict";

  var BUSINESS_EMAIL = "pedi.t@yahoo.com";
  var DEFAULT_LANG = "en";
  var SUPPORTED = ["en", "fa", "ar"];

  /* ---------- i18n ---------- */
  function t(lang, key) {
    var dict = window.I18N[lang] || window.I18N[DEFAULT_LANG];
    return (key in dict) ? dict[key] : (window.I18N[DEFAULT_LANG][key] || key);
  }

  function applyLang(lang) {
    if (SUPPORTED.indexOf(lang) === -1) lang = DEFAULT_LANG;
    var dict = window.I18N[lang];
    var html = document.documentElement;

    html.setAttribute("lang", lang);
    html.setAttribute("dir", dict.dir);

    // Text nodes
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      var val = t(lang, key);
      if (el.tagName === "TITLE") { el.textContent = val; }
      else if (el.tagName === "META") { el.setAttribute("content", val); }
      else { el.textContent = val; }
    });

    // Placeholders
    document.querySelectorAll("[data-i18n-ph]").forEach(function (el) {
      el.setAttribute("placeholder", t(lang, el.getAttribute("data-i18n-ph")));
    });

    // Active button state
    document.querySelectorAll("#langSwitch button").forEach(function (b) {
      b.classList.toggle("is-active", b.getAttribute("data-lang") === lang);
    });

    try { localStorage.setItem("mizban_lang", lang); } catch (e) {}
    document.documentElement.dataset.lang = lang;
  }

  function initLang() {
    var saved = null;
    try { saved = localStorage.getItem("mizban_lang"); } catch (e) {}
    var browser = (navigator.language || "en").slice(0, 2);
    var initial = saved || (SUPPORTED.indexOf(browser) > -1 ? browser : DEFAULT_LANG);
    applyLang(initial);

    document.getElementById("langSwitch").addEventListener("click", function (e) {
      var btn = e.target.closest("button[data-lang]");
      if (btn) applyLang(btn.getAttribute("data-lang"));
    });
  }

  /* ---------- Nav ---------- */
  function initNav() {
    var nav = document.getElementById("nav");
    var burger = document.getElementById("navBurger");
    var links = document.getElementById("navLinks");

    window.addEventListener("scroll", function () {
      nav.classList.toggle("is-scrolled", window.scrollY > 8);
    }, { passive: true });

    burger.addEventListener("click", function () {
      var open = links.classList.toggle("is-open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });

    links.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        links.classList.remove("is-open");
        burger.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ---------- Form tabs ---------- */
  function initTabs() {
    var tabs = document.getElementById("formTabs");
    var forms = document.querySelectorAll(".form");

    function activate(name) {
      tabs.querySelectorAll("button").forEach(function (b) {
        b.classList.toggle("is-active", b.getAttribute("data-tab") === name);
      });
      forms.forEach(function (f) {
        f.classList.toggle("is-active", f.getAttribute("data-form") === name);
      });
    }

    tabs.addEventListener("click", function (e) {
      var btn = e.target.closest("button[data-tab]");
      if (btn) activate(btn.getAttribute("data-tab"));
    });

    // Deep-link: #book opens the booking tab
    function syncFromHash() {
      if (location.hash === "#book") activate("book");
    }
    window.addEventListener("hashchange", syncFromHash);
    syncFromHash();
  }

  /* ---------- Toast ---------- */
  var toastTimer;
  function toast(msg) {
    var el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove("is-show"); }, 5200);
  }

  /* ---------- Forms ---------- */
  var FIELD_LABELS = {
    name: "form.name", contact: "form.contact", destination: "form.dest",
    datetime: "form.datetime", channel: "form.channel", notes: "form.notes",
    service: "form.service", package: "form.package", details: "form.details",
    subject: "form.subject", message: "form.message"
  };

  function initForms() {
    document.querySelectorAll(".form").forEach(function (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var lang = document.documentElement.dataset.lang || DEFAULT_LANG;

        // Validate required fields
        var ok = true;
        form.querySelectorAll("[required]").forEach(function (field) {
          var empty = !field.value.trim();
          field.classList.toggle("invalid", empty);
          if (empty) ok = false;
        });
        if (!ok) { toast(t(lang, "form.required")); return; }

        var type = form.getAttribute("data-form");
        var subjectKey = type === "book" ? "email.subjectBook"
          : type === "request" ? "email.subjectRequest" : "email.subjectMessage";
        var subject = t(lang, subjectKey);

        // Build readable body
        var lines = [];
        form.querySelectorAll("input, select, textarea").forEach(function (field) {
          if (!field.name || !field.value.trim()) return;
          var label = FIELD_LABELS[field.name] ? t(lang, FIELD_LABELS[field.name]) : field.name;
          lines.push(label + ": " + field.value.trim());
        });
        var body = lines.join("\n") + "\n\n— " + t(lang, "meta.title");

        var href = "mailto:" + BUSINESS_EMAIL +
          "?subject=" + encodeURIComponent(subject) +
          "&body=" + encodeURIComponent(body);

        window.location.href = href;
        toast(t(lang, "form.success"));
        form.reset();
      });

      // Clear invalid state as the user types
      form.addEventListener("input", function (e) {
        if (e.target.classList.contains("invalid") && e.target.value.trim()) {
          e.target.classList.remove("invalid");
        }
      });
    });
  }

  /* ---------- Reveal on scroll ---------- */
  function initReveal() {
    var els = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("is-in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Boot ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    initLang();
    initNav();
    initTabs();
    initForms();
    initReveal();
  });
})();
