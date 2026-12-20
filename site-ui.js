/* Couche UI : apparitions au scroll, en-tête, menu mobile, formulaire pas à pas.
   Aucune dépendance. Si ce fichier ne se charge pas, la page reste entièrement utilisable. */
(function () {
  "use strict";
  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. Apparition au défilement (une seule fois, en cascade) ---------- */
  function initReveal() {
    if (reduce || !("IntersectionObserver" in window)) return;
    var groups = [
      ".hero-grid > *",
      ".section-head",
      ".services > .service",
      ".showreel-copy, .showreel-preview",
      ".group-title",
      ".projects > .project",
      ".offers-sub",
      ".offers > .offer",
      ".pains > .pain",
      ".method > .step-card",
      ".stats",
      ".faq-aside",
      ".faq-list > .faq-item",
      ".contact-wrap"
    ];
    var items = [];
    groups.forEach(function (sel) {
      document.querySelectorAll(sel).forEach(function (el) {
        var siblings = Array.prototype.filter.call(el.parentNode.children, function (c) { return c.matches(sel); });
        el.style.setProperty("--i", Math.min(siblings.indexOf(el), 5));
        el.classList.add("reveal");
        items.push(el);
      });
    });
    root.classList.add("js-motion");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    items.forEach(function (el) { io.observe(el); });
    // Filet de sécurité : rien ne doit rester invisible (impression, ancre profonde…)
    window.addEventListener("beforeprint", function () { items.forEach(function (el) { el.classList.add("is-visible"); }); });
  }

  /* ---------- 2. En-tête : ombre au scroll + section active ---------- */
  function initHeader() {
    var header = document.querySelector("header");
    if (!header) return;
    var onScroll = function () { header.classList.toggle("is-scrolled", window.scrollY > 10); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    if (!("IntersectionObserver" in window)) return;
    var links = {};
    document.querySelectorAll('.navlinks > a[href^="#"]:not(.navcta)').forEach(function (a) {
      links[a.getAttribute("href").slice(1)] = a;
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var link = links[entry.target.id];
        if (!link) return;
        if (entry.isIntersecting) {
          Object.keys(links).forEach(function (k) { links[k].classList.remove("is-active"); links[k].removeAttribute("aria-current"); });
          link.classList.add("is-active");
          link.setAttribute("aria-current", "true");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(links).forEach(function (id) {
      var s = document.getElementById(id);
      if (s) io.observe(s);
    });
  }

  /* ---------- 3. Menu mobile plein écran ---------- */
  function initMobileMenu() {
    var toggle = document.querySelector("[data-menu-open]");
    var menu = document.getElementById("mobile-menu");
    if (!toggle || !menu) return;
    var closeBtn = menu.querySelector("[data-menu-close]");
    menu.querySelectorAll("nav a").forEach(function (a, i) { a.style.setProperty("--i", i); });

    function open() {
      menu.classList.add("is-open");
      menu.removeAttribute("inert");
      menu.setAttribute("aria-hidden", "false");
      toggle.setAttribute("aria-expanded", "true");
      document.body.classList.add("menu-open");
      closeBtn.focus();
    }
    function close(restoreFocus) {
      menu.classList.remove("is-open");
      menu.setAttribute("inert", "");
      menu.setAttribute("aria-hidden", "true");
      toggle.setAttribute("aria-expanded", "false");
      document.body.classList.remove("menu-open");
      if (restoreFocus) toggle.focus();
    }
    toggle.addEventListener("click", open);
    closeBtn.addEventListener("click", function () { close(true); });
    menu.addEventListener("click", function (e) { if (e.target.closest("a")) close(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.classList.contains("is-open")) close(true);
    });
    window.matchMedia("(min-width: 681px)").addEventListener("change", function (m) { if (m.matches) close(false); });
  }

  /* ---------- 4. Formulaire : une question à la fois ---------- */
  function initStepper() {
    var form = document.getElementById("lead-form");
    if (!form) return;
    var steps = Array.prototype.slice.call(form.querySelectorAll(".step"));
    if (steps.length < 2) return;
    var bar = form.querySelector(".stepper-bar i");
    var label = form.querySelector("[data-step-label]");
    var back = form.querySelector("[data-step-back]");
    var next = form.querySelector("[data-step-next]");
    var current = 0;

    root.classList.add("js-steps");

    function show(index, fromBack) {
      current = Math.max(0, Math.min(index, steps.length - 1));
      steps.forEach(function (s, i) {
        s.classList.toggle("is-current", i === current);
        s.classList.toggle("from-back", i === current && !!fromBack);
      });
      // Gradient d'objectif : la barre démarre déjà entamée et accélère vers la fin.
      var pct = [20, 45, 72, 92][current] || Math.round(((current + 1) / steps.length) * 100);
      if (bar) bar.style.setProperty("--p", pct + "%");
      if (label) label.textContent = "Étape " + (current + 1) + " sur " + steps.length;
      back.hidden = current === 0;
      form.classList.toggle("on-last", current === steps.length - 1);
      next.hidden = !!steps[current].querySelector(".choices") || current === steps.length - 1;
      var actions = next.parentNode;
      actions.hidden = back.hidden && next.hidden && current !== steps.length - 1;
    }

    function focusStep() {
      var target = steps[current].querySelector("input:not([type=radio]), textarea") || steps[current].querySelector("legend");
      if (target && target.tagName === "LEGEND") { target.setAttribute("tabindex", "-1"); }
      if (target) target.focus({ preventScroll: true });
    }

    function validate(step) {
      var ok = true;
      step.querySelectorAll("input[required], textarea[required]").forEach(function (input) {
        var valid = input.value.trim() !== "" && input.validity.valid;
        input.setAttribute("aria-invalid", valid ? "false" : "true");
        if (!valid && ok) { input.focus(); ok = false; }
      });
      var radios = step.querySelectorAll("input[type=radio]");
      if (radios.length && !step.querySelector("input[type=radio]:checked")) ok = false;
      return ok;
    }

    // Un clic sur une réponse fait avancer : pas de bouton « Suivant » à chercher.
    form.addEventListener("change", function (e) {
      if (e.target.type !== "radio") return;
      var step = e.target.closest(".step");
      if (steps.indexOf(step) !== current) return;
      window.setTimeout(function () { show(current + 1); focusStep(); }, reduce ? 0 : 220);
    });
    next.addEventListener("click", function () {
      if (!validate(steps[current])) return;
      show(current + 1); focusStep();
    });
    back.addEventListener("click", function () { show(current - 1, true); focusStep(); });
    // Entrée dans un champ texte = étape suivante (sauf zone de texte et dernière étape)
    form.addEventListener("keydown", function (e) {
      if (e.key !== "Enter" || e.target.tagName === "TEXTAREA" || current === steps.length - 1) return;
      if (e.target.matches("input")) { e.preventDefault(); next.click(); }
    });
    form.addEventListener("input", function (e) {
      if (e.target.getAttribute("aria-invalid") === "true" && e.target.validity.valid && e.target.value.trim()) {
        e.target.setAttribute("aria-invalid", "false");
      }
    });
    // Validation douce avant l'envoi : on montre le champ manquant, sans tout effacer.
    form.addEventListener("submit", function (e) {
      if (!validate(steps[current])) { e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);

    // Un bouton « Recevoir mon audit » ou une offre présélectionne la réponse 1.
    form.addEventListener("lead:preselect", function () { show(1); });
    form.addEventListener("lead:success", function () {
      form.classList.add("is-done");
      var h = form.querySelector(".form-success h3");
      if (h) { h.setAttribute("tabindex", "-1"); h.focus(); }
    });
    var again = form.querySelector("[data-form-again]");
    if (again) again.addEventListener("click", function () {
      form.classList.remove("is-done");
      var fb = form.querySelector("[data-form-feedback]");
      if (fb) fb.hidden = true;
      show(0); focusStep();
    });

    show(0);
  }


  /* ---------- 5. Widgets : compteurs, jauge d'audit, méthode, lumière ---------- */
  function countUp(el) {
    var target = parseInt(el.getAttribute("data-count"), 10);
    if (isNaN(target)) return;
    if (reduce) { el.textContent = target; return; }
    var start = null, dur = 1400;
    function tick(t) {
      if (start === null) start = t;
      var k = Math.min(1, (t - start) / dur);
      var eased = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(target * eased);
      if (k < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  function onceVisible(el, fn, threshold) {
    if (!("IntersectionObserver" in window)) { fn(); return; }
    var io = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) { io.disconnect(); fn(); }
    }, { threshold: threshold || 0.35 });
    io.observe(el);
  }
  function initWidgets() {
    var audit = document.querySelector("[data-audit]");
    if (audit) {
      audit.querySelectorAll("[data-count]").forEach(function (el) { el.textContent = "0"; });
      onceVisible(audit, function () {
        window.setTimeout(function () {
          var val = audit.querySelector(".gauge .val");
          if (val) {
            var score = parseInt(val.getAttribute("data-score"), 10) || 0;
            val.style.strokeDashoffset = String(377 * (1 - score / 100));
          }
          audit.querySelectorAll("[data-w]").forEach(function (bar) { bar.style.width = bar.getAttribute("data-w") + "%"; });
          audit.querySelectorAll("[data-count]").forEach(countUp);
          window.setTimeout(function () { audit.classList.add("is-live"); }, reduce ? 0 : 900);
        }, reduce ? 0 : 350);
      }, 0.3);
    }
    document.querySelectorAll(".stats [data-count]").forEach(function (el) {
      el.textContent = "0";
      onceVisible(el, function () { countUp(el); }, 0.6);
    });
    // Ligne de la méthode qui se remplit au défilement
    var method = document.querySelector("[data-method]");
    if (method) {
      var line = method.querySelector(".method-line i");
      var cards = method.querySelectorAll(".step-card");
      var update = function () {
        var r = method.getBoundingClientRect();
        var vh = window.innerHeight;
        var k = Math.max(0, Math.min(1, (vh * 0.75 - r.top) / (r.height + vh * 0.25)));
        if (line) line.style.setProperty("--fill", Math.round(k * 100) + "%");
        cards.forEach(function (c, i) { c.classList.toggle("is-on", k >= (i + 0.2) / cards.length || k === 1); });
      };
      update();
      window.addEventListener("scroll", update, { passive: true });
      window.addEventListener("resize", update);
    }
    // Lumière qui suit la souris sur les cartes (souris uniquement)
    if (window.matchMedia("(hover: hover)").matches) {
      document.addEventListener("pointermove", function (e) {
        var card = e.target.closest && e.target.closest(".spot");
        if (!card) return;
        var r = card.getBoundingClientRect();
        card.style.setProperty("--mx", (e.clientX - r.left) + "px");
        card.style.setProperty("--my", (e.clientY - r.top) + "px");
      }, { passive: true });
    }
  }

  function init() {
    initReveal();
    initHeader();
    initMobileMenu();
    initStepper();
    initWidgets();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
