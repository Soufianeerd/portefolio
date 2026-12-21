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
      ".hero-inner > :not(h1)",
      ".head > :not(h2)",
      ".intro-meta",
      ".showreel-copy > :not(h2)",
      ".showreel-preview",
      ".bridge .city",
      ".bridge-points > div",
      ".timeline > .tl-step",
      ".tabs",
      ".faq-list > .faq-item",
      ".faq-help",
      ".contact-wrap",
      ".footer > *"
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
    var onScroll = function () { if (!window.gsap) header.classList.toggle("is-scrolled", window.scrollY > 10); };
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
        if (entry.isIntersecting) {
          Object.keys(links).forEach(function (k) { links[k].classList.remove("is-active"); links[k].removeAttribute("aria-current"); });
          if (!link) return;
          link.classList.add("is-active");
          link.setAttribute("aria-current", "true");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    document.querySelectorAll("main > section[id], main > section.hero").forEach(function (sec) { io.observe(sec); });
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


  /* ---------- 7. Titres révélés mot par mot ---------- */

  function initSplit() {
    var els = document.querySelectorAll("[data-split]");
    if (!els.length || reduce || !("IntersectionObserver" in window)) return;
    els.forEach(function (el) {
      var words = el.textContent.trim().split(/\s+/);
      el.setAttribute("aria-label", el.textContent.trim());
      el.innerHTML = words.map(function (w, i) {
        return '<span class="w" aria-hidden="true"><span style="--wi:' + i + '">' + w.replace(/&/g, "&amp;").replace(/</g, "&lt;") + "</span></span>";
      }).join(" ");
    });
    root.classList.add("js-motion");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); } });
    }, { threshold: 0.2 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- 8. Cartes « Aujourd'hui / Avec moi » ---------- */
  function initPains() {
    var cards = document.querySelectorAll("[data-pain]");
    cards.forEach(function (card) {
      var btns = card.querySelectorAll("[data-view]");
      var before = card.querySelector(".pain-before"), after = card.querySelector(".pain-after");
      function set(view) {
        var isAfter = view === "after";
        card.classList.toggle("is-after", isAfter);
        btns.forEach(function (b) {
          var on = b.getAttribute("data-view") === view;
          b.classList.toggle("is-on", on);
          b.setAttribute("aria-pressed", on ? "true" : "false");
        });
        before.setAttribute("aria-hidden", isAfter ? "true" : "false");
        after.setAttribute("aria-hidden", isAfter ? "false" : "true");
        card._manual = true;
      }
      btns.forEach(function (b) { b.addEventListener("click", function () { set(b.getAttribute("data-view")); }); });
      card._set = set;
    });
    // Démonstration : chaque carte bascule seule une fois visible, si personne n'y a touché.
    if (reduce || !("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        var card = e.target;
        window.setTimeout(function () { if (!card._manual) { card._set("after"); card._manual = false; } }, 1600);
      });
    }, { threshold: 0.6 });
    cards.forEach(function (c) { io.observe(c); });
  }

  /* ---------- 9. Maquettes de services qui s'animent à l'écran ---------- */
  function initMocks() {
    var mocks = document.querySelectorAll(".svc-card");
    mocks.forEach(function (card) {
      onceVisible(card, function () {
        card.classList.add("is-live");
        card.querySelectorAll("[data-count]").forEach(countUp);
      }, 0.35);
    });
  }

  /* ---------- 10. Frise de la méthode ---------- */
  function initTimeline() {
    var tl = document.querySelector("[data-timeline]");
    if (!tl) return;
    var line = tl.querySelector(".tl-line i");
    var steps = tl.querySelectorAll(".tl-step");
    var update = function () {
      var r = tl.getBoundingClientRect(), mid = window.innerHeight * 0.6;
      var k = Math.max(0, Math.min(1, (mid - r.top) / r.height));
      line.style.setProperty("--fill", Math.round(k * 100) + "%");
      steps.forEach(function (s) { s.classList.toggle("is-on", s.getBoundingClientRect().top < mid); });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
  }

  /* ---------- 11. Onglets des tarifs (pilule qui coulisse) ---------- */
  function initTabs() {
    var list = document.querySelector("[data-tabs]");
    if (!list) return;
    var tabs = Array.prototype.slice.call(list.querySelectorAll("[role=tab]"));
    var ind = list.querySelector(".tab-ind");
    function place(t) { ind.style.width = t.offsetWidth + "px"; ind.style.transform = "translateX(" + t.offsetLeft + "px)"; }
    function select(t, focus) {
      tabs.forEach(function (x) {
        var on = x === t;
        x.classList.toggle("is-on", on);
        x.setAttribute("aria-selected", on ? "true" : "false");
        x.tabIndex = on ? 0 : -1;
        document.getElementById(x.getAttribute("aria-controls")).hidden = !on;
      });
      place(t);
      if (focus) t.focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { select(t); });
      t.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight") { e.preventDefault(); select(tabs[(i + 1) % tabs.length], true); }
        if (e.key === "ArrowLeft") { e.preventDefault(); select(tabs[(i - 1 + tabs.length) % tabs.length], true); }
      });
    });
    window.addEventListener("resize", function () { place(list.querySelector(".is-on")); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { place(list.querySelector(".is-on")); });
    place(list.querySelector(".is-on"));
    // Une offre présélectionnée depuis un service ouvre le bon onglet du formulaire, pas des tarifs : rien à faire ici.
  }

  /* ---------- 12. Curseur personnalisé (souris uniquement) ---------- */
  function initCursor() {
    var c = document.querySelector(".cursor");
    if (!c || reduce || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    var ring = c.querySelector(".cursor-ring"), dot = c.querySelector(".cursor-dot");
    var x = -100, y = -100, rx = -100, ry = -100;
    document.addEventListener("pointermove", function (e) {
      x = e.clientX; y = e.clientY;
      c.classList.add("on");
      dot.style.transform = "translate(" + x + "px," + y + "px)";
      c.classList.toggle("hover", !!(e.target.closest && e.target.closest("a,button,select,summary,label.choice")));
    }, { passive: true });
    document.addEventListener("pointerleave", function () { c.classList.remove("on"); });
    (function loop() {
      rx += (x - rx) * 0.15; ry += (y - ry) * 0.15;
      ring.style.transform = "translate(" + rx + "px," + ry + "px)";
      requestAnimationFrame(loop);
    })();
  }


  /* ---------- 13. Services : progression au défilement, inclinaison 3D, réseau qui suit la souris ---------- */
  function initServices() {
    var rows = Array.prototype.slice.call(document.querySelectorAll("[data-svc-row]"));
    if (!rows.length) return;
    rows.forEach(function (row) {
      onceVisible(row, function () {
        row.classList.add("is-live");
        row.querySelectorAll("[data-count]").forEach(countUp);
      }, 0.3);
    });
    if (reduce) { rows.forEach(function (r) { r.style.setProperty("--p", 1); }); return; }
    var ticking = false;
    function update() {
      ticking = false;
      var vh = window.innerHeight;
      rows.forEach(function (row) {
        var r = row.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        // 0 quand la rangée entre par le bas, 1 quand son centre atteint le milieu de l'écran
        var k = (vh - r.top) / (vh * 0.5 + r.height * 0.5);
        row.style.setProperty("--p", Math.max(0, Math.min(1, k)).toFixed(3));
      });
    }
    window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener("resize", update);
    update();
    if (!window.matchMedia("(hover: hover)").matches) return;
    document.querySelectorAll("[data-tilt]").forEach(function (stage) {
      stage.addEventListener("pointermove", function (e) {
        var r = stage.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        stage.style.setProperty("--ry", (x * 14).toFixed(2) + "deg");
        stage.style.setProperty("--rx", (-y * 10).toFixed(2) + "deg");
        if (stage.hasAttribute("data-auto")) {
          stage.style.setProperty("--mx", (x * 30).toFixed(1) + "px");
          stage.style.setProperty("--my", (y * 30).toFixed(1) + "px");
        }
      });
      stage.addEventListener("pointerleave", function () {
        ["--rx", "--ry", "--mx", "--my"].forEach(function (v) { stage.style.removeProperty(v); });
      });
    });
  }

  /* ---------- 14. Mots qui défilent dans l'ouverture ---------- */
  function initRotator() {
    var r = document.querySelector("[data-rotator]");
    if (!r) return;
    var items = r.children, i = 0;
    items[0].classList.add("on");
    if (reduce) return;
    window.setInterval(function () {
      var cur = items[i];
      cur.classList.remove("on"); cur.classList.add("out");
      window.setTimeout(function () { cur.classList.remove("out"); }, 600);
      i = (i + 1) % items.length;
      items[i].classList.add("on");
    }, 2200);
  }

  /* ---------- 15. Formation à la carte + boutons de service qui pré-remplissent le message ---------- */
  function initPrefill() {
    var builder = document.querySelector("[data-builder]");
    var count = builder && builder.querySelector("[data-builder-count]");
    function chosen() {
      return builder ? Array.prototype.map.call(builder.querySelectorAll("input:checked"), function (c) { return c.value; }) : [];
    }
    if (builder) builder.addEventListener("change", function () {
      var n = chosen().length;
      count.textContent = n + (n > 1 ? " modules" : " module");
    });
    var lastPrefill = "";
    document.addEventListener("click", function (e) {
      var t = e.target.closest && e.target.closest("[data-prefill]");
      if (!t) return;
      var msg = document.getElementById("lead-message");
      if (!msg) return;
      var text = t.getAttribute("data-prefill");
      if (t.getAttribute("data-select-service") === "formation") {
        var list = chosen();
        text += list.length ? list.join(", ") + "." : "";
      }
      if (!msg.value.trim() || msg.value === lastPrefill) { msg.value = text; lastPrefill = text; }
    });
  }

  /* ---------- 16. Vidéo de présentation (chargée seulement au clic) ---------- */
  function initShowreel() {
    var trigger = document.querySelector("[data-showreel-open]");
    var dialog = document.getElementById("showreel-dialog");
    if (!trigger || !dialog || !dialog.showModal) return;
    var player = dialog.querySelector("[data-showreel-player]");
    trigger.addEventListener("click", function () {
      var v = document.createElement("video");
      v.controls = true; v.playsInline = true; v.preload = "metadata";
      v.poster = "showreel-poster.webp"; v.src = "showreel-soufiane.mp4";
      v.setAttribute("aria-label", "Vidéo de présentation");
      player.appendChild(v);
      dialog.showModal();
      var p = v.play(); if (p && p.catch) p.catch(function () {});
    });
    dialog.querySelector("[data-showreel-close]").addEventListener("click", function () { dialog.close(); });
    dialog.addEventListener("click", function (e) { if (e.target === dialog) dialog.close(); });
    dialog.addEventListener("close", function () {
      var v = player.querySelector("video");
      if (v) { v.pause(); v.removeAttribute("src"); v.load(); v.remove(); }
      trigger.focus();
    });
  }

  /* ---------- 17. Arc Metz ↔ ville du visiteur ---------- */
  function initBridge() {
    var b = document.querySelector(".bridge");
    if (b) onceVisible(b, function () { b.classList.add("is-live"); }, 0.3);
  }

  function init() {
    initReveal();
    initHeader();
    initMobileMenu();
    initStepper();
    initWidgets();
    initSplit();
    initTimeline();
    initTabs();
    initServices();
    initRotator();
    initPrefill();
    initShowreel();
    initBridge();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
